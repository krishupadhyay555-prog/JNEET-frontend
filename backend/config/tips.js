// One-time tips shown to each account. Bump a version after a big update
// to show that tip once more to everyone (never on every open).
export const CHAT_TIP_VERSION = 1;

/** True when this account hasn't seen the current chat welcome tip. */
export const chatTipDue = (user, version = CHAT_TIP_VERSION) => (Number(user?.chatTipSeen) || 0) < version;
