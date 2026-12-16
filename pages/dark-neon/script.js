// Dark neon login. Dark-only design, so there is no theme toggle;
// boot() simply finds none. Standard validation from auth-kit.js.
AuthKit.boot({
  form: {
    messages: {
      success: 'Player 1 ready. Demo only: nothing was sent.',
    },
  },
});
