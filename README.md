# 🚸 PassoSeguro

**Sistema de acompanhamento e segurança no transporte escolar.**

O **PassoSeguro** é um projeto desenvolvido para facilitar o acompanhamento de alunos durante o transporte escolar, promovendo mais segurança, organização e comunicação entre responsáveis, motoristas e professores.

## 🎯 Objetivo

Oferecer uma solução tecnológica que permita acompanhar informações relacionadas ao transporte escolar e facilitar a comunicação entre os envolvidos no processo.

## ✨ Funcionalidades

- **Responsáveis:** acompanhamento dos alunos, visualização de informações, histórico de eventos e localização.
- **Motoristas:** acesso às informações relacionadas às rotas e ao transporte dos alunos.
- **Professores:** funcionalidades relacionadas à chamada e ao acompanhamento dos alunos.
- **Administradores:** gerenciamento e acompanhamento dos dispositivos Beacon.

## 🛠️ Tecnologias utilizadas

### Aplicativo mobile
- React Native
- Expo
- JavaScript
- React Navigation
- Axios

### Backend
- Node.js
- Express
- MongoDB
- Mongoose
- JSON Web Token (JWT)

## 📁 Estrutura do projeto

```text
PassoSeguroSDK58/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middlewares/
│   │   ├── models/
│   │   ├── routes/
│   │   └── services/
│   └── package.json
│
└── mobile-novo/
    ├── assets/
    ├── src/
    │   ├── context/
    │   ├── navigation/
    │   ├── screens/
    │   ├── services/
    │   └── theme/
    └── package.json
```

## ⚙️ Como executar o projeto

### 1. Backend

Entre na pasta do backend:

```bash
cd backend
npm install
```

Configure as variáveis de ambiente no arquivo `.env` conforme a configuração do projeto.

Inicie o servidor:

```bash
npm run dev
```

### 2. Aplicativo mobile

Em outro terminal, entre na pasta do aplicativo:

```bash
cd mobile-novo
npm install
```

Inicie o Expo:

```bash
npx expo start
```

**Importante:** configure o endereço da API no aplicativo para apontar para o servidor backend.

## 🔐 Segurança

Informações sensíveis, como credenciais, tokens e arquivos `.env`, não devem ser compartilhadas ou publicadas no repositório.

## 👩‍💻 Projeto

**PassoSeguro — Tecnologia e segurança para o transporte escolar.**

Desenvolvido como projeto acadêmico.
