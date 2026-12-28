export type ClientSite = {
  url: string;
  links: {
    play: string;
    playTest: string;
    windows: string;
    mac: string;
  };
  email: string;
  developer: string;
  updated: string;
};

declare const __PEEKIT__: ClientSite;

export const peekit: ClientSite = __PEEKIT__;
