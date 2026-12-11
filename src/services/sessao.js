// A sessão persiste ao recarregar a aba, sem manter credenciais no armazenamento permanente.
localStorage.removeItem('token');
localStorage.removeItem('usuario');

export function obterToken() { return sessionStorage.getItem('token'); }
function avisar() { window.dispatchEvent(new Event('sessao-alterada')); }
export function salvarToken(token) { sessionStorage.setItem('token', token); avisar(); }
export function limparSessao() { sessionStorage.removeItem('token'); avisar(); }
