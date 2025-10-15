import { driver } from './data';
import { Invite, Guest, GiftItem } from './types';
import { generateId, generateToken } from './utils';

export async function seedData() {
  // Criar convidado demo
  const guest: Guest = {
    id: generateId(),
    name: 'Maria Silva',
    phone: '(11) 98765-4321',
    inviteSlug: 'maria-silva',
    accessToken: generateToken(),
    notes: 'Convidada especial',
  };

  await driver.saveGuest(guest);

  // Criar convite demo
  const invite: Invite = {
    id: generateId(),
    guestId: guest.id,
    title: 'Chá de Panela da Ana e João',
    eventDateTime: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(), // 30 dias no futuro
    location: {
      address: 'Rua das Flores, 123 - Jardim Primavera, São Paulo - SP',
      mapLink: 'https://maps.google.com',
    },
    attire: 'Esporte fino',
    menu: [
      'Entrada: Bruschetta de tomate',
      'Prato principal: Risoto de cogumelos',
      'Sobremesa: Petit gateau',
      'Bebidas: Vinho, suco e água',
    ],
    message: 'Estamos muito felizes em compartilhar este momento especial com você! Sua presença é muito importante para nós. 💕',
    showCuriosities: true,
    curiosities: [
      'Nos conhecemos na faculdade há 8 anos',
      'Nossa primeira viagem juntos foi para a praia',
      'Adoramos cozinhar juntos aos domingos',
      'Temos dois gatinhos: Mel e Canela',
    ],
    theme: {
      primary: '#F8BBD0',
      secondary: '#BBDEFB',
    },
    faq: [
      {
        question: 'Como confirmar presença?',
        answer: 'Clique em um dos botões de RSVP na página do convite: Confirmar, Talvez ou Não Posso.',
      },
      {
        question: 'Como visualizar/comprar itens?',
        answer: 'Role até a seção "Lista de Presentes" e clique em "Ver Item" para abrir o link da loja. Você pode reservar o item clicando em "Reservar".',
      },
      {
        question: 'O que fazer se o item já foi comprado?',
        answer: 'Escolha outro item da lista ou entre em contato com os organizadores através do WhatsApp.',
      },
      {
        question: 'Qual é a localização do evento?',
        answer: 'O endereço completo está disponível na seção "Localização" do convite. Clique em "Abrir Mapa" para ver no Google Maps.',
      },
      {
        question: 'Qual é o traje recomendado?',
        answer: 'Recomendamos esporte fino para o evento.',
      },
      {
        question: 'Qual será o menu da janta?',
        answer: 'O menu completo está disponível na seção "Menu da Janta" do convite.',
      },
    ],
  };

  await driver.saveInvite(invite);

  // Criar itens de presente demo
  const gifts: GiftItem[] = [
    {
      id: generateId(),
      title: 'Jogo de Panelas Antiaderente',
      description: 'Conjunto com 5 peças de panelas antiaderentes',
      price: 299.90,
      linkUrl: 'https://www.example.com/panelas',
      imageUrl: 'https://images.unsplash.com/photo-1584990347449-39b4aa02c7a0?w=400',
      status: 'available',
      updatedAt: new Date().toISOString(),
    },
    {
      id: generateId(),
      title: 'Liquidificador Potente',
      description: 'Liquidificador de alta potência com 12 velocidades',
      price: 189.90,
      linkUrl: 'https://www.example.com/liquidificador',
      imageUrl: 'https://images.unsplash.com/photo-1570222094114-d054a817e56b?w=400',
      status: 'available',
      updatedAt: new Date().toISOString(),
    },
    {
      id: generateId(),
      title: 'Jogo de Facas Profissional',
      description: 'Kit com 6 facas de aço inox com suporte',
      price: 159.90,
      linkUrl: 'https://www.example.com/facas',
      imageUrl: 'https://images.unsplash.com/photo-1593618998160-e34014e67546?w=400',
      status: 'reserved',
      reservedByGuestId: guest.id,
      updatedAt: new Date().toISOString(),
    },
    {
      id: generateId(),
      title: 'Jogo de Pratos',
      description: 'Conjunto de 12 pratos de porcelana',
      price: 249.90,
      linkUrl: 'https://www.example.com/pratos',
      imageUrl: 'https://images.unsplash.com/photo-1578500494198-246f612d3b3d?w=400',
      status: 'available',
      updatedAt: new Date().toISOString(),
    },
    {
      id: generateId(),
      title: 'Cafeteira Elétrica',
      description: 'Cafeteira elétrica com timer programável',
      price: 179.90,
      linkUrl: 'https://www.example.com/cafeteira',
      imageUrl: 'https://images.unsplash.com/photo-1517668808822-9ebb02f2a0e6?w=400',
      status: 'purchased',
      reservedByGuestId: guest.id,
      updatedAt: new Date().toISOString(),
    },
    {
      id: generateId(),
      title: 'Jogo de Taças',
      description: 'Conjunto de 12 taças de cristal',
      price: 199.90,
      linkUrl: 'https://www.example.com/tacas',
      imageUrl: 'https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?w=400',
      status: 'available',
      updatedAt: new Date().toISOString(),
    },
    {
      id: generateId(),
      title: 'Mixer de Mão',
      description: 'Mixer portátil com múltiplas velocidades',
      price: 89.90,
      linkUrl: 'https://www.example.com/mixer',
      imageUrl: 'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=400',
      status: 'available',
      updatedAt: new Date().toISOString(),
    },
    {
      id: generateId(),
      title: 'Assadeiras de Vidro',
      description: 'Conjunto com 3 assadeiras de vidro temperado',
      price: 129.90,
      linkUrl: 'https://www.example.com/assadeiras',
      imageUrl: 'https://images.unsplash.com/photo-1556910103-1c02745aae4d?w=400',
      status: 'available',
      updatedAt: new Date().toISOString(),
    },
  ];

  for (const gift of gifts) {
    await driver.saveGift(gift);
  }

  // Criar alguns dados de analytics
  await driver.logView(invite.id);
  await driver.logView(invite.id);
  await driver.logView(invite.id);
  await driver.logRSVP(invite.id, 'yes');

  console.log('✅ Dados demo criados com sucesso!');
  console.log(`\n📧 Credenciais Admin:`);
  console.log(`   Email: admin@example.com`);
  console.log(`   Senha: admin123`);
  console.log(`\n🔗 Link do Convidado:`);
  console.log(`   /i/${guest.inviteSlug}?t=${guest.accessToken}`);
}



// Executar seed se chamado diretamente
if (require.main === module) {
  seedData()
    .then(() => {
      console.log("✅ Seed executado com sucesso!");
      process.exit(0);
    })
    .catch((error) => {
      console.error("❌ Erro ao executar seed:", error);
      process.exit(1);
    });
}

