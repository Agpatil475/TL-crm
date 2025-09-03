export const hasPermission = (user, perm) => {
  return user?.permissions?.includes(perm);
};
