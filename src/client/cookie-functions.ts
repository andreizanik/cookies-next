import { serialize } from 'cookie';
import type { CookieReadOptions, OptionsType, TmpCookiesObj, CookieValueTypes } from '../common/types';
import { stringify, decodeCookieValues, getCookieValue, isClientSide, getRenderPhase } from '../common/utils';

const ensureClientSide = (options?: OptionsType) => {
  if (!isClientSide(options)) {
    throw new Error(
      'You are trying to access cookies on the server side. Please, use the server-side import with `cookies-next/server` instead.',
    );
  }
};

const readCookies = (options?: OptionsType): TmpCookiesObj | undefined => {
  ensureClientSide(options);
  if (getRenderPhase() === 'server') {
    return;
  }
  const cookies: TmpCookiesObj = {};
  const documentCookies = document.cookie ? document.cookie.split('; ') : [];

  for (let i = 0, len = documentCookies.length; i < len; i++) {
    const cookieParts = documentCookies[i].split('=');
    const cookie = cookieParts.slice(1).join('=');
    const name = cookieParts[0];
    cookies[name] = cookie;
  }

  return cookies;
};

const getCookies = (options?: CookieReadOptions): TmpCookiesObj | undefined => {
  const cookies = readCookies(options);
  return cookies && options?.decode ? decodeCookieValues(cookies, options.decode) : cookies;
};

const getCookie = (key: string, options?: CookieReadOptions): CookieValueTypes => {
  return getCookieValue(readCookies(options), key, options?.decode);
};

const setCookie = (key: string, data: any, options?: OptionsType): void => {
  ensureClientSide(options);
  if (getRenderPhase() === 'server') {
    return;
  }
  const _cookieOptions = options || {};
  const cookieStr = serialize(key, stringify(data), { path: '/', ..._cookieOptions });
  document.cookie = cookieStr;
};

const deleteCookie = (key: string, options?: OptionsType): void => {
  ensureClientSide(options);
  setCookie(key, '', { ...options, maxAge: -1 });
};

const hasCookie = (key: string, options?: OptionsType): boolean => {
  ensureClientSide(options);
  if (!key) return false;
  const cookies = readCookies(options);
  if (!cookies) {
    return false;
  }
  return Object.prototype.hasOwnProperty.call(cookies, key);
};

const revalidateCookies = (
  onChange: (newCookies: TmpCookiesObj | undefined) => void,
  previousCookies: TmpCookiesObj | undefined,
): void => {
  ensureClientSide();
  if (getRenderPhase() === 'server') {
    return;
  }
  const currentCookies = getCookies();
  const hasChanged = Object.keys({ ...currentCookies, ...previousCookies }).some(
    key => currentCookies?.[key] !== previousCookies?.[key],
  );

  if (hasChanged) {
    onChange(currentCookies);
    previousCookies = currentCookies;
  }
};

export { getCookies, getCookie, setCookie, deleteCookie, hasCookie, revalidateCookies };
