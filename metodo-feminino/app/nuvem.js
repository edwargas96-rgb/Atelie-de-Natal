/* Conexão com o Supabase: login por código no e-mail e progresso salvo na nuvem. */
(function () {
  var URL_SB = "https://wzsydnijxuxmcgcchjri.supabase.co";
  var CHAVE_PUB = "sb_publishable_7S-9fRdEJxfV-X5CJEOEgw_m_fQIbmt";
  var CHAVE_APP = "mf-app-gamificado";
  if (!window.supabase) return;
  var sb = window.supabase.createClient(URL_SB, CHAVE_PUB, { auth: { persistSession: true, autoRefreshToken: true } });

  function puxarProgresso(uid) {
    return sb.from("progresso").select("dados").eq("user_id", uid).maybeSingle().then(function (r) {
      if (r.data && r.data.dados && Object.keys(r.data.dados).length) {
        try { localStorage.setItem(CHAVE_APP, JSON.stringify(r.data.dados)); } catch (e) {}
      }
    });
  }
  var timer = null;
  function salvarNuvem(dados) {
    clearTimeout(timer);
    timer = setTimeout(function () {
      sb.auth.getUser().then(function (r) {
        if (!r.data || !r.data.user) return;
        sb.from("progresso").upsert({ user_id: r.data.user.id, dados: dados, atualizado_em: new Date().toISOString() });
      });
    }, 1200);
  }
  function sair() {
    return sb.auth.signOut().finally(function () {
      try { localStorage.removeItem("mf-logado"); localStorage.removeItem(CHAVE_APP); } catch (e) {}
      location.href = "login.html";
    });
  }
  // confere a sessão e se a compra continua ativa (reembolso bloqueia)
  function conferir() {
    return sb.auth.getSession().then(function (r) {
      if (!r.data.session) return sair();
      return sb.rpc("sou_aluna").then(function (a) { if (a.data === false) return sair(); });
    });
  }
  window.MF = { sb: sb, puxarProgresso: puxarProgresso, salvarNuvem: salvarNuvem, sair: sair, conferir: conferir };
})();
