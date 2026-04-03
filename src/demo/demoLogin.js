// DEMO LOGIN START
// Remove this file and the related import/button in LoginRegister.jsx
// when the demo bypass is no longer needed.
export const DEMO_LOGIN_ENABLED = true;

const DEMO_USER = {
  email: 'demo@hilfenebenan.de',
  password: 'Demo123!',
  full_name: 'Demo Nutzer',
};

export async function loginWithDemoAccount({ login, register }) {
  try {
    return await login({
      email: DEMO_USER.email,
      password: DEMO_USER.password,
    });
  } catch {
    return register({
      email: DEMO_USER.email,
      password: DEMO_USER.password,
      full_name: DEMO_USER.full_name,
    });
  }
}
// DEMO LOGIN END
