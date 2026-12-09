import * as SecureStore from "expo-secure-store";

const KEY = "token";
export const getToken = () => SecureStore.getItemAsync(KEY);
export const saveToken = (token: string) => SecureStore.setItemAsync(KEY, token);
export const deleteToken = () => SecureStore.deleteItemAsync(KEY);