import { useEffect } from "react";

/**
 * Names the browser tab after what a page shows once it knows, such as a player's name: the
 * page's static title ("Player · Cheap Pop") only says what kind of page it is.
 */
export function usePageTitle(name: string | undefined) {
  useEffect(() => {
    if (name) document.title = `${name} · Cheap Pop`;
  }, [name]);
}
