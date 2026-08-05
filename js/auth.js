const SigltAuth = (() => {
  let _usuario = null;

  function decodificarJwt(token) {
    try {
      const p = token.split(".")[1];
      const pad = p.replace(/-/g, "+").replace(/_/g, "/");
      const padded = pad + "=".repeat((4 - pad.length % 4) % 4);
      return JSON.parse(atob(padded));
    } catch { return null; }
  }

  function salvar(loginData) {
    SigltApi.salvarTokens(loginData.accessToken, loginData.refreshToken);
    _usuario = decodificarJwt(loginData.accessToken);
  }

  function limpar() { SigltApi.limparTokens(); _usuario = null; }

  function getUsuario() {
    if (_usuario) return _usuario;
    const t = SigltApi.getAccessToken();
    if (t) { _usuario = decodificarJwt(t); return _usuario; }
    return null;
  }

  function estaAutenticado() { const u = getUsuario(); if (!u) return false; return u.exp * 1000 > Date.now(); }
  function getPerfil() { return getUsuario()?.perfil || ""; }
  function isAdministrador() { return getPerfil() === "Administrador"; }
  function isMotorista() { return getPerfil() === "Motorista"; }
  function isFuncionario() { return getPerfil() === "Funcionario"; }
  function isPortalProprio() { return isMotorista() || isFuncionario(); }

  return { salvar, limpar, getUsuario, estaAutenticado, getPerfil, isAdministrador, isMotorista, isFuncionario, isPortalProprio };
})();
