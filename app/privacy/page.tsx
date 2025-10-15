export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 to-blue-50">
      <header className="bg-gradient-to-r from-pink-200 to-blue-200 py-8 shadow-lg">
        <div className="container mx-auto px-4">
          <h1 className="text-4xl font-bold text-gray-800 text-center">Política de Privacidade</h1>
        </div>
      </header>

      <main className="container mx-auto px-4 py-12 max-w-3xl">
        <div className="bg-white rounded-2xl p-8 shadow-lg space-y-6">
          <section>
            <h2 className="text-2xl font-semibold text-gray-800 mb-4">Coleta de Dados</h2>
            <p className="text-gray-700 leading-relaxed">
              Este sistema de convites coleta apenas informações essenciais para o funcionamento do evento:
              nome do convidado, confirmação de presença (RSVP), e interações com a lista de presentes
              (visualizações e reservas).
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-gray-800 mb-4">Analytics Limitado</h2>
            <p className="text-gray-700 leading-relaxed">
              Os dados de analytics coletados limitam-se a:
            </p>
            <ul className="list-disc list-inside text-gray-700 mt-2 space-y-1">
              <li>Contagem de visualizações de convites por dia</li>
              <li>Cliques em links de itens da lista de presentes</li>
              <li>Confirmações de presença (RSVP)</li>
            </ul>
            <p className="text-gray-700 leading-relaxed mt-4">
              <strong>Não coletamos:</strong> informações de dispositivo, endereço IP, tempo de permanência
              na página, ou qualquer outro dado de rastreamento individual.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-gray-800 mb-4">Armazenamento</h2>
            <p className="text-gray-700 leading-relaxed">
              Atualmente, todos os dados são armazenados localmente no navegador (localStorage) em modo
              demonstração. Nenhuma informação é enviada para servidores externos.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-gray-800 mb-4">Uso dos Dados</h2>
            <p className="text-gray-700 leading-relaxed">
              Os dados coletados são utilizados exclusivamente para:
            </p>
            <ul className="list-disc list-inside text-gray-700 mt-2 space-y-1">
              <li>Gerenciar confirmações de presença</li>
              <li>Controlar reservas e compras de itens da lista de presentes</li>
              <li>Fornecer estatísticas básicas aos organizadores do evento</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-gray-800 mb-4">Seus Direitos</h2>
            <p className="text-gray-700 leading-relaxed">
              Você pode solicitar a remoção de seus dados a qualquer momento entrando em contato com os
              organizadores do evento através dos canais de comunicação fornecidos no convite.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-gray-800 mb-4">Contato</h2>
            <p className="text-gray-700 leading-relaxed">
              Para questões sobre privacidade ou uso de dados, entre em contato através do WhatsApp
              disponibilizado no convite.
            </p>
          </section>
        </div>
      </main>

      <footer className="bg-gray-800 text-white py-6 mt-12">
        <div className="container mx-auto px-4 text-center">
          <p className="text-sm">
            <a href="/" className="hover:underline">Voltar ao início</a>
          </p>
        </div>
      </footer>
    </div>
  );
}

