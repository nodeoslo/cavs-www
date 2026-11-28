import sanityClient from '@sanity/client'

const client = sanityClient({
  projectId: 'e5dtp8wy',
  dataset: 'production',
  useCdn: true
})

// Image files uploaded before July 2017 are gone from cdn.sanity.io, but their
// asset documents still exist and still have a `url`. Those legacy asset
// documents are the only ones without an `extension` field, which makes them
// possible to identify without requesting every file.
// Run `npm run missing-images` to verify this against the CDN and to list the
// affected documents.
const MISSING_ASSETS_QUERY = '*[_type == "sanity.imageAsset" && !defined(extension)]{url}'
const MISSING_ASSETS_TTL = 10 * 60 * 1000

let missingUrls = null
let missingUrlsFetchedAt = 0

function getMissingUrls() {
  const isFresh = Date.now() - missingUrlsFetchedAt < MISSING_ASSETS_TTL
  if (missingUrls && isFresh) {
    return missingUrls
  }
  const request = client.fetch(MISSING_ASSETS_QUERY)
    .then(assets => new Set(assets.map(asset => asset.url).filter(Boolean)))
    .catch(() => {
      // Don't cache failures; pages still render, just without the check
      if (missingUrls === request) {
        missingUrls = null
      }
      return new Set()
    })
  missingUrls = request
  missingUrlsFetchedAt = Date.now()
  return missingUrls
}

function canBeShown(asset) {
  return Boolean(asset && asset.url)
}

// An image entry is an object with an `asset`, e.g. `{_key, asset: {url}}`
function isUnavailableImage(entry) {
  return Boolean(entry) && typeof entry === 'object' && 'asset' in entry && !canBeShown(entry.asset)
}

// Walks a query result and treats images whose file is missing exactly like
// images that were never there:
// - the `url` is stripped from the asset (the original is kept in `missingUrl`)
// - image entries without a usable asset are removed from arrays such as
//   `imageAssets` and `portraits`, so `images[0]` is always an image that can
//   be shown
function removeMissingImages(value, urls) {
  if (Array.isArray(value)) {
    value.forEach(item => removeMissingImages(item, urls))
    for (let i = value.length - 1; i >= 0; i--) {
      if (isUnavailableImage(value[i])) {
        value.splice(i, 1)
      }
    }
  } else if (value && typeof value === 'object') {
    if (typeof value.url === 'string' && urls.has(value.url)) {
      value.missing = true
      value.missingUrl = value.url
      delete value.url
    }
    Object.keys(value).forEach(key => removeMissingImages(value[key], urls))
  }
  return value
}

function createFetch() {
  return (query, params) => Promise.all([
    client.fetch(query, params),
    getMissingUrls()
  ]).then(([result, urls]) => removeMissingImages(result, urls))
}

export default createFetch
