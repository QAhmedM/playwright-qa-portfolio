// Public demo accounts listed on the Sauce Demo login page.
export const PASSWORD = 'secret_sauce';

export const users = {
  standard: { username: 'standard_user', password: PASSWORD },
  lockedOut: { username: 'locked_out_user', password: PASSWORD },
  wrongPassword: { username: 'standard_user', password: 'wrong_password' },
};

export const loginErrors = {
  lockedOut: 'Epic sadface: Sorry, this user has been locked out.',
  wrongCredentials: 'Epic sadface: Username and password do not match any user in this service',
  usernameRequired: 'Epic sadface: Username is required',
  passwordRequired: 'Epic sadface: Password is required',
};
