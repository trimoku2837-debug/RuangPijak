import { renderHomeRoom } from "./home.js";
import { renderInnerRoom } from "./inner-room.js";

/**
 * Mengembalikan renderer sesuai ID ruang.
 * Ruang Utama memiliki tampilan kanvas alam penuh; 6 portal memakai template ruang dalam terpisah.
 */
export function getRoomRenderer(roomId) {
  if (roomId === "utama") {
    return renderHomeRoom;
  }
  return renderInnerRoom;
}
