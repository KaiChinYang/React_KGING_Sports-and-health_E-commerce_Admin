export const setAuthCookie = (token, expired) => {
  document.cookie = `PAPAYA_KG_TOKEN=${token};expires=${new Date(expired)}; path=/`;
};
