export const ROLE_HOME = {
  student: '/student',
  faculty: '/faculty',
  admin: '/admin',
  management: '/management',
};

export const ROLE_LABEL = {
  student: 'Student',
  faculty: 'Faculty',
  admin: 'Administrator',
  management: 'Institution management',
};

export const homeFor = (role) => ROLE_HOME[role] || '/login';
