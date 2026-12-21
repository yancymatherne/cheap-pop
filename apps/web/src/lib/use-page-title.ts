import { useEffect } from "react";

/**
 * Names the browser tab after what a page shows once it knows, such as a player's name: the
 * page's static title ("Player · Cheap Pop") only says what kind of page it is.
 *
 * Next puts the static title back after a navigation within the site (from one player to
 * another, or a new pair on the rivalry page), after this has run, so while the page is open
 * the name is set again whenever the title changes away from it.
 */
export function usePageTitle(name: string | undefined) {
  useEffect(() => {
    if (!name) return undefined;
    const wanted = `${name} · Cheap Pop`;
    const keep = () => {
      if (document.title !== wanted) document.title = wanted;
    };
    keep();
    const observer = new MutationObserver(keep);
    observer.observe(document.head, { childList: true, subtree: true, characterData: true });
    return () => observer.disconnect();
  }, [name]);
}
