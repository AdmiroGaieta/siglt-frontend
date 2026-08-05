# SIGLT Frontend

Interface web do **Sistema Integrado de Gestão de Transporte, Logística, Stock e Efetivos**.

## Stack
- HTML + CSS + JavaScript puro (sem frameworks, sem CDN)
- PWA instalável (manifest + service worker)
- Hash-based routing

## Portais por perfil

| Perfil | Acesso |
|---|---|
| Administrador | Tudo + Usuários + Auditoria |
| GestorTransporte | Dashboard, Motoristas, Frota, Escalas, Relatórios |
| GestorLogistico | Dashboard, Logística, Stock, Relatórios |
| RH | Dashboard, RH |
| Operador | Dashboard, Logística, Stock |
| Motorista | **Meu Painel** — próprias viagens, escalas, carta |
| Funcionario | **Meu Painel** — próprios dados RH |

## Credenciais por defeito
- Utilizador: `admin`
- Password: `Admin@123`

## Configuração
Edita `js/config.js` para apontar para o teu backend:
```js
const SIGLT_CONFIG = { apiBaseUrl: "https://siglt-api-latest.onrender.com/api" };
```
