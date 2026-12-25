const SEVEN_DAYS = 7 * 24 * 60 * 60 * 1000;

function cookieOptions() {
  return {
    httpOnly: true, // JavaScript in the browser can't read it
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production", // HTTPS only when live
  };
}

function setLoginCookie(res, user) {
  res.cookie("token", user.getJWT(), { ...cookieOptions(), maxAge: SEVEN_DAYS });
}

// The options must match, or the browser keeps the old cookie.
function clearLoginCookie(res) {
  res.clearCookie("token", cookieOptions());
}

module.exports = { setLoginCookie, clearLoginCookie };
