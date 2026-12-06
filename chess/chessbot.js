// "Play against Aniket" settings.
// username: Aniket's chess.com username. rating: his rapid rating, used to set the engine's strength.
// book: positions from his own games -> the moves he played there and how often.
//   key = first four fields of the FEN (pieces, side, castling, en passant), value = { "e2e4": 14, "d2d4": 3 }
// The book is generated from his public chess.com games; until then the bot plays from the engine alone.
window.ANIKET_BOT = {
  username: "",
  rating: null,
  games: 0,
  book: {},
};
