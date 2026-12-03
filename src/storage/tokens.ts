import * as SecureStore from 'expo-secure-store';

const ACCESS = 'josfarm_access';
const REFRESH = 'josfarm_refresh';

export const tokenStore = {
  getAccess: () => SecureStore.getItemAsync(ACCESS),
  getRefresh: () => SecureStore.getItemAsync(REFRESH),
  setAccess: (v: string) => SecureStore.setItemAsync(ACCESS, v),
  setRefresh: (v: string) => SecureStore.setItemAsync(REFRESH, v),
  async setBoth(access: string, refresh: string) {
    await SecureStore.setItemAsync(ACCESS, access);
    await SecureStore.setItemAsync(REFRESH, refresh);
  },
  async clear() {
    await SecureStore.deleteItemAsync(ACCESS);
    await SecureStore.deleteItemAsync(REFRESH);
  },
};
