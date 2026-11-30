# Star Frontier Universe

Servidor central do universo multiplayer de **Star Frontier**. Este repositório é independente do cliente de jogo e representa um único universo lógico compartilhado por todos os jogadores.

## Responsabilidades

- Autenticar e manter sessões de conexão (a autenticação de produção será integrada por um provedor próprio).
- Manter presença e identidade dos jogadores.
- Validar ações autoritativas e publicar alterações do estado compartilhado.
- Gerenciar entidades, naves e regiões do universo.
- Persistir o estado durável do universo.
- Distribuir atualizações por área de interesse, sem criar mundos ou salas independentes.

## Arquitetura inicial

- **HTTP**: endpoint de saúde e metadados do serviço.
- **WebSocket**: canal persistente para eventos multiplayer.
- **Protocolo versionado**: mensagens JSON com identificador, tipo, versão e payload.
- **Servidor autoritativo**: o cliente pode prever movimentos para suavidade visual, mas o servidor será responsável por validar e confirmar alterações compartilhadas.
- **Um universo lógico**: escalabilidade futura poderá separar processos e bancos de dados, mantendo uma única identidade e estado global do universo.

## Estrutura

```text
src/
  config/       configuração e validação do ambiente
  firebase/     Firebase Admin SDK, identidade e Firestore
  protocol/     contratos das mensagens cliente-servidor
  server/       inicialização HTTP e WebSocket
  accounts/     contratos de contas, sessões e dispositivos
  index.ts      ponto de entrada
```

## Executar localmente

Requisitos: Node.js 20 ou superior.

```bash
npm install
cp .env.example .env
npm run dev
```

Verificação de vida do processo: `GET http://localhost:8080/health`

Verificação de prontidão do Firestore: `GET http://localhost:8080/ready`. Este endpoint faz uma solicitação autenticada e somente de leitura ao Firestore; retorna HTTP 200 quando o projeto e as credenciais estão configurados e o banco está acessível, ou HTTP 503 caso contrário.

O WebSocket fica disponível em `ws://localhost:8080/ws`.

## Primeira mensagem

Após conectar, o cliente envia uma mensagem `universe:hello`:

```json
{
  "id": "msg-unique-id",
  "type": "universe:hello",
  "version": 1,
  "payload": {
    "clientVersion": "0.1.0"
  }
}
```

O servidor responde com `universe:welcome` ou `protocol:error`. Esta etapa estabelece somente o transporte e o contrato inicial; não representa ainda autenticação real, persistência, movimentação de entidades ou simulação do universo.

## Integração com Star.frontier

O cliente deverá consumir este servidor por um módulo multiplayer isolado do Three.js Runtime. A integração será feita por contratos HTTP/WebSocket documentados, sem copiar o código do cliente para este repositório. A próxima etapa será definir identidade/sessões e o fluxo de entrada no universo antes de sincronizar jogadores e naves.

## Segurança e estado atual

Esta é uma fundação de desenvolvimento, não um servidor pronto para produção. Antes de abrir acesso público serão necessários autenticação verificável, TLS/WSS, limites de mensagens, validação de payloads, autorização por entidade, persistência, observabilidade e testes de carga.

## Identidade de conta e continuidade entre aparelhos

A conta é a identidade permanente do jogador. O `accountId` é criado pelo servidor e permanece igual quando o jogador troca de aparelho, reinstala o jogo ou altera o nome público. Entrar com outra conta significa outra identidade. Personagens, sessões e dispositivos têm identificadores próprios e não substituem a conta. Consulte `docs/ACCOUNT-IDENTITY.md` e os contratos em `src/accounts/`.

## Firebase Authentication e Firestore

Firebase Authentication prova a identidade externa do jogador; o servidor Universe continua autoritativo para o estado multiplayer.

- O servidor valida Firebase ID tokens pelo Firebase Admin SDK, incluindo verificação de revogação.
- O par verificado `issuer + subject` (Firebase UID) será associado ao `accountId` interno e imutável criado pelo servidor.
- E-mail é metadado de perfil/contato, não a chave permanente da conta.
- O Firestore foi preparado como armazenamento do servidor, mas esta camada ainda não cria contas, sessões, coleções ou permissões administrativas.
- O endpoint `GET /ready` confirma a conectividade real com o Firestore sem criar ou alterar documentos.

### Configuração local

O arquivo `.env.example` já contém o Project ID `starfrontieruniverse`. Copie-o para `.env` e configure as credenciais locais:

1. Use uma conta de serviço dedicada, com permissões mínimas necessárias.
2. Guarde o JSON de credenciais fora deste repositório e restrinja o acesso ao arquivo.
3. Defina `GOOGLE_APPLICATION_CREDENTIALS` com o caminho absoluto desse arquivo.
4. Nunca envie o JSON, a chave privada ou segredos para o GitHub, chat ou cliente do jogo.

Em produção, prefira uma identidade de serviço vinculada ao ambiente de hospedagem / Workload Identity, sem baixar chave privada. Consulte `src/firebase/README.md`.

O Admin SDK é exclusivo do servidor e ignora as regras de segurança do Firestore; por isso, a identidade de serviço deve ser protegida por IAM. Não confie em e-mail, `accountId` ou papel administrativo enviados pelo cliente. A criação e associação das contas será implementada em uma etapa própria.
