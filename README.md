# Sistema de Convites - Chá de Panela

Plataforma completa para gerenciar convites de chá de panela com lista de presentes integrada, desenvolvida com Next.js 14, TypeScript, Tailwind CSS e Lucide React.

## 🚀 Tecnologias

- **Next.js 14** (App Router)
- **TypeScript**
- **Tailwind CSS**
- **Lucide React** (ícones)
- **Recharts** (gráficos)
- **Zod** (validação)
- **clsx** e **tailwind-merge** (utilitários de estilo)

## 📋 Funcionalidades

### Painel Administrativo

- ✅ Login com credenciais fixas (`admingiuseph@gmail.com` / `ctpjesusateu123`)
- ✅ Dashboard com estatísticas e analytics
- ✅ CRUD completo de convites, convidados e presentes
- ✅ Geração de links únicos para cada convidado
- ✅ Atribuição de presentes a convidados específicos
- ✅ Visualização de status dos presentes (disponível/reservado/comprado)
- ✅ Gráficos de visualizações por dia
- ✅ Taxa de conversão (confirmações/visualizações)

### Página do Convidado

- ✅ Acesso via link único com token
- ✅ Contagem regressiva para o evento
- ✅ Sistema de RSVP (Confirmar/Talvez/Não posso)
- ✅ Lista de presentes com filtros
- ✅ Reserva e confirmação de compra de presentes
- ✅ FAQ personalizável
- ✅ Informações do evento (localização, traje, menu)
- ✅ Curiosidades do casal (opcional)
- ✅ Notificações toast para feedback

### Analytics

- ✅ Contagem de visualizações por dia
- ✅ Cliques em links de presentes
- ✅ Confirmações de presença (RSVP)
- ✅ **Sem coleta de dados de dispositivo ou tempo de tela**

## 🗄️ Arquitetura de Dados

O projeto utiliza o **Repository Pattern** com drivers intercambiáveis:

- **LocalStorageDriver** (ativo): Armazena dados no localStorage do navegador
- **FirebaseDriver** (stub): Preparado para integração futura com Firestore

### Trocar Driver

Edite o arquivo `.env.local`:

```env
NEXT_PUBLIC_DATA_DRIVER=local  # ou 'firebase'
```

## 🛠️ Instalação e Execução

### 1. Instalar dependências

```bash
npm install
```

### 2. Executar em modo desenvolvimento

```bash
npm run dev
```

O projeto estará disponível em [http://localhost:3000](http://localhost:3000)

### 3. Popular dados demo

Para facilitar os testes, você pode popular o sistema com dados de demonstração. Crie um convidado e alguns presentes executando o seguinte no console do navegador (após abrir a aplicação):

1. Acesse http://localhost:3000/admin/login
2. Faça login com `admingiuseph@gmail.com` / `ctpjesusateu123`
3. Use a interface para criar convites, convidados e presentes

Ou importe e execute a função seed programaticamente.

## 📁 Estrutura do Projeto

```
cha-de-panela/
├── app/
│   ├── admin/              # Páginas administrativas
│   │   ├── login/          # Login admin
│   │   ├── invites/        # Gerenciar convites
│   │   ├── guests/         # Gerenciar convidados
│   │   └── gifts/          # Gerenciar presentes
│   ├── i/[slug]/           # Página do convidado
│   ├── privacy/            # Política de privacidade
│   └── page.tsx            # Página inicial
├── components/
│   ├── admin/              # Componentes admin
│   │   └── AnalyticsChart.tsx
│   └── guest/              # Componentes do convidado
│       ├── Countdown.tsx
│       ├── RSVPForm.tsx
│       ├── GiftCard.tsx
│       └── FAQ.tsx
├── lib/
│   ├── data/               # Camada de dados
│   │   ├── driver.ts       # Interface do driver
│   │   ├── localStorage.ts # Implementação localStorage
│   │   ├── firebase.ts     # Stub Firebase
│   │   └── index.ts        # Seletor de driver
│   ├── hooks/              # React hooks
│   │   └── useToast.tsx
│   ├── types.ts            # Tipos TypeScript
│   ├── utils.ts            # Utilitários
│   └── seed.ts             # Dados demo
├── config/
│   └── theme.ts            # Configuração de cores
└── .env.local              # Variáveis de ambiente
```

## 🎨 Tema Visual

- **Primária**: Rosa (#F8BBD0)
- **Secundária**: Azul claro (#BBDEFB)
- **Gradientes**: Rosa → Azul
- **Acessibilidade**: Contraste AA

## 🔐 Credenciais do Sistema

### Admin
- **Email**: `admingiuseph@gmail.com`
- **Senha**: `ctpjesusateu123`

## 🔮 Integrações Futuras

### Firebase Firestore

1. Descomente as importações em `lib/data/firebase.ts`
2. Configure as variáveis de ambiente no `.env.local`:

```env
NEXT_PUBLIC_FIREBASE_API_KEY=your_api_key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id
```

3. Implemente os métodos em `FirebaseDriver`
4. Altere `NEXT_PUBLIC_DATA_DRIVER=firebase`

### Evolution API (WhatsApp)

Hooks vazios preparados para notificações futuras:
- `onRSVPConfirmed`
- `onGiftReserved`

Configure as variáveis:
```env
EVOLUTION_API_URL=https://your-evolution-api.com
EVOLUTION_API_TOKEN=your_token
```

## 📊 Analytics e Privacidade

O sistema coleta apenas:
- Visualizações de convites (por dia)
- Cliques em links de presentes
- Confirmações de presença

**Não coletamos**:
- Informações de dispositivo
- Endereço IP
- Tempo de permanência
- Dados de rastreamento individual

Veja a [Política de Privacidade](/privacy) completa.

## 🚀 Deploy

### Build para produção

```bash
npm run build
npm start
```

### Vercel (Recomendado)

O projeto está pronto para deploy na Vercel. Basta conectar seu repositório e fazer o deploy.

## 📝 Licença

Este projeto é um exemplo educacional e pode ser usado livremente.

---

**Desenvolvido com 💕 usando Next.js 14 e TypeScript**

# cha_panela
# cha_panela
