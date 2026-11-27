import axios from 'axios';
import { CookieJar } from 'tough-cookie';
import dotenv from 'dotenv';

dotenv.config();

const rawBase = (process.env.BASE_URL || '').trim();
export const BASE_URL = (rawBase.startsWith('http') ? rawBase : 'http://localhost:8081').replace(/\/+$/, '');

export function createClient({ maxRedirects = 5 } = {}) {
  const jar = new CookieJar();
  const client = axios.create({
    maxRedirects,
    validateStatus: () => true
  });

  client.defaults.baseURL = BASE_URL;

  client.interceptors.request.use(async (config) => {
    const fullUrl = config.url && config.url.startsWith('http')
      ? config.url
      : `${BASE_URL}${config.url || ''}`;
    config.url = fullUrl;
    config.baseURL = undefined;
    const cookieHeader = await jar.getCookieString(fullUrl);
    if (cookieHeader) {
      config.headers = config.headers || {};
      config.headers.Cookie = cookieHeader;
    }
    return config;
  });

  client.interceptors.response.use(async (response) => {
    const setCookie = response.headers['set-cookie'];
    if (setCookie && response.config?.url) {
      const cookies = Array.isArray(setCookie) ? setCookie : [setCookie];
      for (const c of cookies) {
        await jar.setCookie(c, response.config.url);
      }
    }
    return response;
  });

  return { client, jar };
}
