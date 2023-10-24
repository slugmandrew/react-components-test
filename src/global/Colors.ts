import Color from "color"

/**
 * General memoize function that can be used to cache return values
 */
const memoize = (fun: (n: string) => string) => {
  const cache = new Map<string, string>()
  return function (n: string) {
    const maybeCached = cache.get(n)
    if (maybeCached !== undefined) {
      return maybeCached
    } else {
      const result = fun(n)
      cache.set(n, result)
      return result
    }
  }
}

/**
 * Takes a colour and generates a lighter colour.
 *
 * The colour is initially lightened, and optionally has its opacity changed if it is still not light enough
 *
 * @param color a string value representing a css colour
 */
const getLightVariant: (color: string) => string = (color: string) => {
  // get the colour
  const hslValue = Color(color)
  // make it lighter
  const lighter = hslValue.lighten(0.2)

  // Now we perform some checks on the luminosity (brightness)...

  // For very light colours, this will already turn them white, in which case slightly darken and return
  if (lighter.luminosity() === 1) {
    return lighter.darken(0.03).toString()
  }

  // Otherwise, if the lighter colour is still too dark, add some transparency
  if (lighter.luminosity() < 0.8) {
    const trans = lighter.alpha(0.2)
    return trans.toString()
  } else {
    return lighter.toString()
  }
}

const getDarkVariant: (color: string) => string = (color: string) => {
  return Color(color).darken(0.2).toString()
}

// call these memoized functions instead of the ones above!
export const colorLightVariant = memoize(getLightVariant)
export const colorDarkVariant = memoize(getDarkVariant)
