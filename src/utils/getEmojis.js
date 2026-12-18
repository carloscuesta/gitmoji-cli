// @flow
import cache from './emojisCache'

const getEmojis = async (
  skipCache: boolean = false
): Promise<Array<Object>> => {
  const emojisFromCache = cache.getEmojis()

  if (cache.isAvailable() && !skipCache) return emojisFromCache

  const { default: fetchEmojis } = await import('./fetchEmojis.js')
  return fetchEmojis(emojisFromCache)
}

export default getEmojis
