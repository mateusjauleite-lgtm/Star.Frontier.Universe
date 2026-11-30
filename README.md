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
  protocol/     contratos das mensagens cliente-servidor
  server/       inicialização HTTP e WebSocket
  index.ts      ponto de entrada
```

## Executar localmente

Requisitos: Node.js 20 ou superior.

```bash
npm install
cp .env.example .env
npm run dev
```

Verificação de saúde: `GET http://localhost:8080/health`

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


## Firebase integration (initial adapter)

Firebase is the authentication identity provider; the Universe server remains authoritative for multiplayer state.

- Firebase Authentication proves the signed-in identity.
- The server verifies Firebase ID tokens with the Firebase Admin SDK, including revocation checks.
- The verified pair `issuer + subject` is the external identity mapped to the server-owned immutable `accountId`.
- Email is profile/contact metadata and may be used during the initial owner bootstrap, but it is not the permanent account key.
- Firestore persistence and administrative authorization are separate next steps; this adapter does not yet create accounts, sessions, or owner privileges.

### Configuration

Set `FIREBASE_PROJECT_ID` to the Firebase project ID. For local development, provide Application Default Credentials (for example, `GOOGLE_APPLICATION_CREDENTIALS` pointing to a service-account JSON file kept outside the repository). On hosted Google Cloud infrastructure, prefer the runtime service identity/workload identity instead of downloading a private key.

Never commit service-account JSON files, private keys, or production credentials. Do not trust a client-supplied email or account ID; only use claims returned by successful Admin SDK token verification.
