import fetch from 'node-fetch'
import ora from 'ora'

import configurationVault from '../../src/utils/configurationVault'
import getEmojis from '../../src/utils/getEmojis'
import buildFetchOptions from '../../src/utils/buildFetchOptions'
import emojisCache from '../../src/utils/emojisCache'
import * as stubs from './stubs'

jest.mock('../../src/utils/emojisCache')

describe('getEmojis', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    emojisCache.getEmojis.mockReturnValue([])
    fetch.mockResponse(JSON.stringify(stubs.gitmojisResponse))
  })

  it('returns the cached list without starting a download', async () => {
    emojisCache.isAvailable.mockReturnValue(true)
    emojisCache.getEmojis.mockReturnValue(stubs.gitmojis)

    expect(await getEmojis()).toBe(stubs.gitmojis)
    expect(ora).not.toHaveBeenCalled()
    expect(fetch).not.toHaveBeenCalled()
    expect(emojisCache.createEmojis).not.toHaveBeenCalled()
  })

  it.each([
    ['when the cache is missing', false, false],
    ['when a refresh is requested', true, true]
  ])('downloads and caches the list %s', async (_, available, skipCache) => {
    emojisCache.isAvailable.mockReturnValue(available)

    expect(await getEmojis(skipCache)).toEqual(stubs.gitmojisResponse.gitmojis)
    expect(fetch).toHaveBeenCalledWith(
      configurationVault.getGitmojisUrl(),
      buildFetchOptions()
    )
    expect(emojisCache.createEmojis).toHaveBeenCalledWith(
      stubs.gitmojisResponse.gitmojis
    )
  })

  it('reports no new emojis after refreshing an up-to-date cache', async () => {
    emojisCache.isAvailable.mockReturnValue(true)
    emojisCache.getEmojis.mockReturnValue(stubs.gitmojisResponse.gitmojis)
    const info = jest.fn()
    ora.mockReturnValueOnce({ start: () => ({ info }) })

    expect(await getEmojis(true)).toEqual([])
    expect(info).toHaveBeenCalledWith('Gitmojis already up to date')
  })
})
