export type ExampleIcon =
  | "site"
  | "button"
  | "card"
  | "navbar"
  | "form"
  | "modal"
  | "hero"
  | "pricing"
  | "alert";

export interface Example {
  id: string;
  name: string;
  description: string;
  icon: ExampleIcon;
  /** Gradiente de destaque do card */
  accent: [string, string];
  /** Fundo da pré-visualização */
  surface: "light" | "dark";
  /** "page": site de página inteira (sem centralizar, ocupa a largura toda) */
  layout?: "page";
  css: string;
  html: string;
}

export const EXAMPLES: Example[] = [
  {
    id: "site",
    name: "Site do Tailor",
    description: "A própria landing do Tailor: header com blur, hero com texto em degradê, grid responsivo e hovers.",
    icon: "site",
    accent: ["#fafafa", "#71717a"],
    surface: "dark",
    layout: "page",
    css: `/* A landing page do Tailor, escrita em CSS puro */
.site {
  min-height: 100vh;
  background-color: #09090b;
  color: #fafafa;
}

.nav {
  position: sticky;
  top: 0;
  z-index: 10;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 14px 24px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
  background-color: rgba(9, 9, 11, 0.7);
  backdrop-filter: blur(12px);
}

.logo {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 15px;
  font-weight: 600;
}

.logo-mark {
  display: grid;
  place-items: center;
  width: 28px;
  height: 28px;
  border-radius: 8px;
  background: linear-gradient(135deg, #fafafa, #71717a);
  color: #09090b;
  font-size: 14px;
  font-weight: 700;
}

.links {
  display: none;
  gap: 24px;
  font-size: 14px;
  color: #a1a1aa;

  & a:hover {
    color: #fafafa;
  }
}

.star {
  padding: 8px 14px;
  border: 1px solid rgba(255, 255, 255, 0.12);
  border-radius: 10px;
  font-size: 13px;
  font-weight: 500;
  transition: background-color 0.2s;

  &:hover {
    background-color: rgba(255, 255, 255, 0.06);
  }
}

.hero {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 72px 24px 48px;
  text-align: center;
}

.badge {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 4px 12px 4px 4px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 9999px;
  font-size: 12px;
  line-height: 1.5;
  color: #a1a1aa;
}

.badge b {
  padding: 2px 8px;
  border-radius: 9999px;
  background-color: #fafafa;
  color: #09090b;
  font-size: 10px;
  line-height: 1.5;
  font-weight: 700;
}

.title {
  margin-top: 24px;
  font-size: 40px;
  font-weight: 700;
  line-height: 1.05;
  letter-spacing: -0.04em;
}

.title span {
  background: linear-gradient(90deg, #fafafa, #71717a);
  background-clip: text;
  color: transparent;
}

.subtitle {
  max-width: 520px;
  margin-top: 16px;
  font-size: 16px;
  line-height: 1.6;
  color: #a1a1aa;
}

.actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 12px;
  margin-top: 32px;
}

.btn-primary {
  padding: 12px 22px;
  border-radius: 12px;
  background-color: #fafafa;
  color: #09090b;
  font-size: 14px;
  font-weight: 600;
  box-shadow: 0 8px 30px -8px rgba(255, 255, 255, 0.3);
  transition: transform 0.2s;

  &:hover {
    transform: translateY(-2px);
  }
}

.btn-ghost {
  padding: 12px 22px;
  border: 1px solid rgba(255, 255, 255, 0.12);
  border-radius: 12px;
  color: #d4d4d8;
  font-size: 14px;
  font-weight: 500;

  &:hover {
    background-color: rgba(255, 255, 255, 0.06);
  }
}

.editors {
  display: grid;
  gap: 16px;
  max-width: 960px;
  margin: 0 auto;
  padding: 0 24px;
}

.panel {
  overflow: hidden;
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 16px;
  background-color: rgba(255, 255, 255, 0.03);
}

.panel-head {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 10px 14px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.06);
  font-family: ui-monospace, monospace;
  font-size: 11px;
  color: #71717a;
}

.panel-head i {
  display: block;
  width: 10px;
  height: 10px;
  border-radius: 9999px;
  background-color: #3f3f46;
}

.panel-head span {
  margin-left: 8px;
}

.code {
  padding: 16px;
  font-family: ui-monospace, monospace;
  font-size: 12px;
  line-height: 1.7;
  white-space: pre-wrap;
  color: #d4d4d8;
}

.features {
  display: grid;
  gap: 16px;
  max-width: 960px;
  margin: 0 auto;
  padding: 64px 24px;
}

.feature {
  padding: 20px;
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 16px;
  background-color: rgba(255, 255, 255, 0.02);
  transition: border-color 0.2s;

  &:hover {
    border-color: rgba(255, 255, 255, 0.2);
  }
}

.feature h3 {
  font-size: 15px;
  font-weight: 600;
}

.feature p {
  margin-top: 6px;
  font-size: 13px;
  line-height: 1.6;
  color: #a1a1aa;
}

.footer {
  padding: 24px;
  border-top: 1px solid rgba(255, 255, 255, 0.08);
  font-size: 12px;
  line-height: 1.5;
  text-align: center;
  color: #71717a;
}

@media (min-width: 768px) {
  .links {
    display: flex;
  }

  .title {
    font-size: 64px;
  }

  .editors {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .features {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}`,
    html: `<div class="site">
  <header class="nav">
    <a class="logo"><span class="logo-mark">T</span>Tailor</a>
    <nav class="links"><a>Conversor</a><a>Exemplos</a><a>Antes vs Depois</a><a>GitHub</a></nav>
    <a class="star">★ Star on GitHub</a>
  </header>
  <section class="hero">
    <span class="badge"><b>NOVO</b>Tailwind v4 + 186 propriedades CSS</span>
    <h1 class="title">CSS em Tailwind,<br><span>sob medida.</span></h1>
    <p class="subtitle">Cole seu CSS e receba classes Tailwind otimizadas em tempo real. Nesting, media queries, pseudo-estados e cores.</p>
    <div class="actions"><a class="btn-primary">Converter agora</a><a class="btn-ghost">Ver exemplos</a></div>
  </section>
  <div class="editors">
    <div class="panel">
      <div class="panel-head"><i></i><i></i><i></i><span>input.css</span></div>
      <pre class="code">.btn {
  display: flex;
  padding: 12px 24px;
  border-radius: 12px;
}</pre>
    </div>
    <div class="panel">
      <div class="panel-head"><i></i><i></i><i></i><span>tailwind</span></div>
      <pre class="code">flex py-3 px-6 rounded-xl</pre>
    </div>
  </div>
  <section class="features">
    <div class="feature"><h3>Tempo real</h3><p>As classes aparecem enquanto você digita, sem apertar nada.</p></div>
    <div class="feature"><h3>Otimizado</h3><p>py-3 px-6 em vez de quatro paddings. Classes curtas e ordenadas.</p></div>
    <div class="feature"><h3>Pixel a pixel</h3><p>Compare o antes e o depois com nota de fidelidade visual.</p></div>
  </section>
  <footer class="footer">Feito por Marcos Vinicius · Tailor</footer>
</div>`,
  },
  {
    id: "button",
    name: "Botão",
    description: "Gradiente, sombra colorida, hover, active e foco acessível.",
    icon: "button",
    accent: ["#3b82f6", "#8b5cf6"],
    surface: "dark",
    css: `.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 12px 24px;
  font-size: 14px;
  font-weight: 600;
  color: #ffffff;
  background: linear-gradient(to right, #3b82f6, #8b5cf6);
  border: none;
  border-radius: 12px;
  box-shadow: 0 10px 15px -3px rgba(59, 130, 246, 0.3);
  cursor: pointer;
  transition: all 0.2s ease-in-out;

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 20px 25px -5px rgba(59, 130, 246, 0.4);
  }

  &:active {
    transform: scale(0.95);
  }

  &:focus-visible {
    outline: 2px solid #60a5fa;
    outline-offset: 2px;
  }
}
`,
    html: `<button class="btn">Começar agora →</button>`,
  },
  {
    id: "card",
    name: "Card de produto",
    description: "Hover com elevação e group-hover no título.",
    icon: "card",
    accent: ["#06b6d4", "#6366f1"],
    surface: "light",
    css: `.product-card {
  width: 288px;
  overflow: hidden;
  background-color: #ffffff;
  border: 1px solid #e5e7eb;
  border-radius: 16px;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
  transition: transform 0.3s ease-out;
}

.product-card:hover {
  transform: translateY(-4px);
}

.product-image {
  height: 176px;
  background: linear-gradient(135deg, #06b6d4, #6366f1);
}

.product-body {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 20px;
}

.product-title {
  font-size: 18px;
  font-weight: 700;
  color: #111827;
  transition: color 0.2s;
}

.product-card:hover .product-title {
  color: #4f46e5;
}

.product-price {
  font-size: 24px;
  font-weight: 800;
  letter-spacing: -0.025em;
  color: #111827;
}

.product-button {
  margin-top: 8px;
  padding: 10px 16px;
  font-weight: 500;
  color: #fff;
  background-color: #111827;
  border-radius: 8px;
}
`,
    html: `<div class="product-card">
  <div class="product-image"></div>
  <div class="product-body">
    <h3 class="product-title">Fone Aurora Pro</h3>
    <p class="product-price">R$ 899</p>
    <button class="product-button">Adicionar ao carrinho</button>
  </div>
</div>`,
  },
  {
    id: "navbar",
    name: "Navbar",
    description: "Sticky com blur e links responsivos via media query.",
    icon: "navbar",
    accent: ["#22d3ee", "#3b82f6"],
    surface: "light",
    css: `.navbar {
  position: sticky;
  top: 0;
  z-index: 50;
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  padding: 16px 24px;
  background-color: rgba(255, 255, 255, 0.8);
  backdrop-filter: blur(12px);
  border-bottom: 1px solid #e5e7eb;
}

.logo {
  font-size: 20px;
  font-weight: 800;
  letter-spacing: -0.05em;
  color: #0f172a;
}

.nav-links {
  display: none;
  gap: 24px;

  @media (min-width: 640px) {
    display: flex;
  }
}

.nav-link {
  font-size: 14px;
  font-weight: 500;
  color: #475569;
  text-decoration: none;

  &:hover {
    color: #0f172a;
  }
}
`,
    html: `<nav class="navbar">
  <span class="logo">acme</span>
  <div class="nav-links">
    <a class="nav-link" href="#">Produto</a>
    <a class="nav-link" href="#">Preços</a>
    <a class="nav-link" href="#">Blog</a>
  </div>
</nav>`,
  },
  {
    id: "form",
    name: "Formulário",
    description: "Inputs com placeholder, foco com ring e estado disabled.",
    icon: "form",
    accent: ["#6366f1", "#a855f7"],
    surface: "light",
    css: `.form {
  display: flex;
  flex-direction: column;
  gap: 16px;
  width: 100%;
  max-width: 384px;
  padding: 24px;
  background: #fff;
  border-radius: 16px;
  box-shadow: 0 1px 3px 0 rgba(0, 0, 0, 0.1);
}

.field {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.label {
  font-size: 14px;
  font-weight: 500;
  color: #374151;
}

.input {
  padding: 10px 12px;
  font-size: 14px;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  outline: none;
  transition: border-color 0.15s, box-shadow 0.15s;

  &::placeholder {
    color: #9ca3af;
  }

  &:focus {
    border-color: #6366f1;
    box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.2);
  }
}

.submit {
  padding: 10px;
  font-weight: 600;
  color: white;
  background-color: #4f46e5;
  border-radius: 8px;
}

.submit:hover {
  background-color: #4338ca;
}

.submit:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
`,
    html: `<form class="form">
  <div class="field">
    <label class="label">E-mail</label>
    <input class="input" placeholder="voce@exemplo.com" />
  </div>
  <div class="field">
    <label class="label">Senha</label>
    <input class="input" type="password" placeholder="••••••••" />
  </div>
  <button class="submit" type="button">Entrar</button>
</form>`,
  },
  {
    id: "modal",
    name: "Modal",
    description: "Overlay fixo com backdrop blur e ações alinhadas.",
    icon: "modal",
    accent: ["#f43f5e", "#a855f7"],
    surface: "dark",
    css: `.overlay {
  position: fixed;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
  background-color: rgba(0, 0, 0, 0.6);
  backdrop-filter: blur(4px);
}

.modal {
  width: 100%;
  max-width: 448px;
  padding: 24px;
  background: #18181b;
  border: 1px solid #27272a;
  border-radius: 24px;
  box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25);
}

.modal-title {
  font-size: 20px;
  font-weight: 600;
  color: #fafafa;
}

.modal-text {
  margin-top: 8px;
  font-size: 14px;
  line-height: 1.625;
  color: #a1a1aa;
}

.modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  margin-top: 24px;
}

.btn-ghost {
  padding: 8px 16px;
  color: #d4d4d8;
  border-radius: 8px;

  &:hover {
    background-color: #27272a;
  }
}

.btn-danger {
  padding: 8px 16px;
  font-weight: 500;
  color: #fff;
  background-color: #dc2626;
  border-radius: 8px;
}
`,
    html: `<div class="overlay">
  <div class="modal">
    <h2 class="modal-title">Excluir projeto?</h2>
    <p class="modal-text">Essa ação não pode ser desfeita. Todos os arquivos e deploys serão removidos permanentemente.</p>
    <div class="modal-actions">
      <button class="btn-ghost">Cancelar</button>
      <button class="btn-danger">Excluir</button>
    </div>
  </div>
</div>`,
  },
  {
    id: "hero",
    name: "Hero Section",
    description: "Texto com gradiente, badge e CTA com glow responsivo.",
    icon: "hero",
    accent: ["#22d3ee", "#8b5cf6"],
    surface: "dark",
    css: `.hero {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 64px 24px;
  text-align: center;
  background: linear-gradient(to bottom, #0f172a, #020617);
  border-radius: 24px;
}

.hero-badge {
  padding: 4px 12px;
  font-size: 12px;
  font-weight: 500;
  color: #67e8f9;
  background-color: rgba(34, 211, 238, 0.1);
  border: 1px solid rgba(34, 211, 238, 0.2);
  border-radius: 9999px;
}

.hero-title {
  margin-top: 24px;
  font-size: 36px;
  font-weight: 800;
  line-height: 1.25;
  letter-spacing: -0.025em;
  background: linear-gradient(to right, #ffffff, #94a3b8);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;

  @media (min-width: 640px) {
    font-size: 48px;
  }
}

.hero-subtitle {
  max-width: 448px;
  margin-top: 16px;
  color: #94a3b8;
}

.hero-cta {
  margin-top: 32px;
  padding: 12px 24px;
  font-weight: 600;
  color: #020617;
  background-color: #22d3ee;
  border-radius: 9999px;
  box-shadow: 0 0 40px rgba(34, 211, 238, 0.4);
}
`,
    html: `<section class="hero">
  <span class="hero-badge">Novo · v2.0</span>
  <h1 class="hero-title">Construa mais rápido.</h1>
  <p class="hero-subtitle">A plataforma para times que querem lançar produtos incríveis sem fricção.</p>
  <button class="hero-cta">Começar grátis</button>
</section>`,
  },
  {
    id: "pricing",
    name: "Pricing",
    description: "Card de plano com badge absoluto e lista de recursos.",
    icon: "pricing",
    accent: ["#8b5cf6", "#d946ef"],
    surface: "dark",
    css: `.pricing-card {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 24px;
  width: 320px;
  padding: 32px;
  background-color: #0a0a0a;
  border: 1px solid #262626;
  border-radius: 24px;
}

.plan-badge {
  position: absolute;
  top: -12px;
  right: 24px;
  padding: 4px 12px;
  font-size: 12px;
  font-weight: 600;
  color: white;
  background: linear-gradient(to right, #8b5cf6, #d946ef);
  border-radius: 9999px;
}

.plan-name {
  font-size: 14px;
  font-weight: 500;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  color: #a78bfa;
}

.plan-price {
  font-size: 48px;
  font-weight: 700;
  color: #fafafa;
}

.plan-period {
  font-size: 16px;
  font-weight: 400;
  color: #737373;
}

.plan-features {
  display: flex;
  flex-direction: column;
  gap: 12px;
  list-style: none;
  font-size: 14px;
  color: #d4d4d4;
}

.plan-cta {
  padding: 12px;
  font-weight: 600;
  color: #0a0a0a;
  background-color: #fafafa;
  border-radius: 12px;
  transition: background-color 0.2s;

  &:hover {
    background-color: #e5e5e5;
  }
}
`,
    html: `<div class="pricing-card">
  <span class="plan-badge">Popular</span>
  <p class="plan-name">Pro</p>
  <p class="plan-price">R$ 49<span class="plan-period">/mês</span></p>
  <ul class="plan-features">
    <li>✓ Projetos ilimitados</li>
    <li>✓ Domínio personalizado</li>
    <li>✓ Analytics em tempo real</li>
  </ul>
  <button class="plan-cta">Assinar agora</button>
</div>`,
  },
  {
    id: "alert",
    name: "Alerta",
    description: "Borda lateral, ícone e uma propriedade não suportada.",
    icon: "alert",
    accent: ["#f59e0b", "#f97316"],
    surface: "light",
    css: `.alert {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  max-width: 420px;
  padding: 16px;
  background-color: #fffbeb;
  border-left: 4px solid #f59e0b;
  border-radius: 8px;
}

.alert-icon {
  flex-shrink: 0;
  width: 20px;
  height: 20px;
  margin-top: 2px;
  background-color: #f59e0b;
  border-radius: 9999px;
}

.alert-title {
  font-weight: 600;
  color: #78350f;
}

.alert-text {
  margin-top: 4px;
  font-size: 14px;
  color: #92400e;
  text-shadow: 0 1px 0 rgba(255, 255, 255, 0.5);
}
`,
    html: `<div class="alert">
  <div class="alert-icon"></div>
  <div>
    <p class="alert-title">Atenção</p>
    <p class="alert-text">Seu período de teste termina em 3 dias. Atualize seu plano para continuar.</p>
  </div>
</div>`,
  },
];

export const DEFAULT_EXAMPLE = EXAMPLES[0];
