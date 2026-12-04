/* Ponte: todas as animações detalhadas agora vêm de aulas.js (mesma boneca para todos os exercícios). */
window.Detalhe = {
  tem: function (id) { return !!(window.Aulas && Aulas.tem(id)); },
  criar: function (el, id) { return Aulas.criar(el, id); }
};
