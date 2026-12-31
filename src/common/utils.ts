import type { CookiesFn, OptionsType, TmpCookiesObj } from './types';

export const stringify = (value: any) => {
  try {
    if (typeof value === 'string') {
      return value;
    }
    const stringifiedValue = JSON.stringify(value);
    return stringifiedValue;
  } catch (e) {
    return value;
  }
};

export const decode = (str: string): string => {
  if (!str) return str;
  return str.replace(/(%[0-9A-Z]{2})+/g, decodeURIComponent);
};

export const decodeCookieValues = (cookies: TmpCookiesObj, decodeValue: typeof decode): TmpCookiesObj =>
  Object.fromEntries(
    Object.entries(cookies).map(([key, value]) => [key, value === undefined ? value : decodeValue(value)]),
  );

export const getCookieValue = (cookies: TmpCookiesObj | undefined, key: string, customDecode?: typeof decode) => {
  if (customDecode && cookies && !Object.prototype.hasOwnProperty.call(cookies, key)) return undefined;
  const value = cookies?.[key];
  return value === undefined ? undefined : (customDecode ?? decode)(value);
};

export const isClientSide = (options?: OptionsType) => {
  return !options?.req && !options?.res && !(options && 'cookies' in options && (options?.cookies as CookiesFn));
};

export const getRenderPhase = () => (typeof window === 'undefined' ? 'server' : 'client');
