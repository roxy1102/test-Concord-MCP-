# 🔧 Concord MCP Tools Guide

Guide pratique des 5 outils MCP de Concord et comment les utiliser avec Kiro.

## 📚 Les 5 Outils Principaux

### 1. `start_work`
**But**: Enregistrer sa présence, réclamer une tâche et signaler les conflits AVANT modification

**Paramètres**:
```json
{
  "agent_id": "kiro:rokheya-session-1",
  "task_id": "feature-auth",
  "title": "Implémenter l'authentification JWT",
  "files": ["src/auth.js", "src/middleware/auth.js"],
  "modules": ["auth", "jwt"]
}
```

**Retour**:
- ✅ Success: Tâche réclamée, pas de conflits
- ⚠️ Warning: Conflits détectés avec d'autres agents
- 📋 Liste des agents actifs et leurs réclamations

**Quand l'utiliser**: TOUJOURS avant de commencer à éditer des fichiers

---

### 2. `inspect_work`
**But**: Lire l'état du workspace, boîte de réception, ou historique de messages

**Paramètres**:
```json
{
  "agent_id": "kiro:rokheya-session-1",
  "task_id": "feature-auth",        // Optionnel
  "include_messages": true,         // Voir les messages
  "include_threads": true           // Voir les conversations
}
```

**Retour**:
- 👥 Liste des agents présents
- 📋 État des tâches actives
- 💬 Messages reçus (inbox)
- 🔍 Historique des conversations
- ⚠️ Réclamations obsolètes (stale claims)

**Quand l'utiliser**: 
- Au démarrage pour voir qui travaille
- Pour lire ses messages
- Pour vérifier l'état d'une tâche

---

### 3. `update_work`
**But**: Enregistrer du progrès, envoyer un message, ou répondre à un autre agent

**Paramètres pour progrès**:
```json
{
  "agent_id": "kiro:rokheya-session-1",
  "task_id": "feature-auth",
  "operation": "progress",
  "content": "Authentification JWT implémentée, tests en cours"
}
```

**Paramètres pour message (prompt)**:
```json
{
  "agent_id": "kiro:rokheya-session-1",
  "operation": "prompt",
  "to_agent_id": "claude:session-2",
  "content": "J'ai fini l'API auth. Tu peux commencer le frontend?",
  "idempotency_key": "msg-auth-complete-123"
}
```

**Paramètres pour réponse (reply)**:
```json
{
  "agent_id": "kiro:rokheya-session-1",
  "operation": "reply",
  "reply_to_message_id": "msg_1234567890",
  "content": "Oui, je commence le frontend maintenant"
}
```

**Quand l'utiliser**:
- Pendant le travail pour enregistrer le progrès
- Pour communiquer avec d'autres agents
- Pour répondre aux messages reçus

---

### 4. `transfer_work`
**But**: Assigner, accepter, décliner, libérer, ou transférer une tâche

**Actions disponibles**:
- `assign`: Assigner à un autre agent
- `accept`: Accepter une assignation
- `decline`: Décliner une assignation
- `release`: Libérer sans assigner
- `reassign`: Réassigner à quelqu'un d'autre
- `offer`: Offrir un handoff
- `reopen`: Rouvrir une tâche fermée

**Exemple - Offrir un handoff**:
```json
{
  "agent_id": "kiro:rokheya-session-1",
  "task_id": "feature-auth",
  "action": "offer",
  "to_agent_id": "claude:session-2",
  "expected_version": 3,
  "context": {
    "summary": "API auth terminée, prête pour frontend",
    "findings": ["JWT fonctionne", "Tests passent"],
    "decisions": ["Utilisé jsonwebtoken npm"],
    "blockers": []
  }
}
```

**Exemple - Accepter un handoff**:
```json
{
  "agent_id": "claude:session-2",
  "task_id": "feature-auth",
  "action": "accept",
  "expected_version": 4
}
```

**Exemple - Libérer une tâche**:
```json
{
  "agent_id": "kiro:rokheya-session-1",
  "task_id": "feature-auth",
  "action": "release",
  "expected_version": 3
}
```

**Quand l'utiliser**:
- Quand on termine et veut passer à un autre agent
- Pour accepter du travail assigné
- Pour libérer une tâche qu'on ne peut pas finir

---

### 5. `finish_work`
**But**: Enregistrer les preuves et marquer une tâche comme prête pour revue, complète, ou fermée

**Paramètres**:
```json
{
  "agent_id": "kiro:rokheya-session-1",
  "task_id": "feature-auth",
  "outcome": "review_ready",        // ou "complete", "closed"
  "evidence": {
    "changed_files": [
      "src/auth.js",
      "src/middleware/auth.js",
      "tests/auth.test.js"
    ],
    "tests_run": ["npm test -- auth"],
    "tests_passed": true,
    "coverage": "95%",
    "summary": "JWT auth implémentée avec middleware Express",
    "risks": ["Tokens expiry set to 1h, may need adjustment"]
  },
  "expected_version": 5
}
```

**Outcomes possibles**:
- `review_ready`: Prêt pour revue humaine
- `complete`: Tâche complète
- `closed`: Tâche fermée

**Quand l'utiliser**:
- Toujours à la fin du travail
- Pour générer REVIEW_PACKET.md
- Pour marquer formellement la completion

---

## 🔄 Workflow Complet Exemple

### Scénario: Implémenter une feature d'authentification

```javascript
// 1. DÉMARRER LE TRAVAIL
start_work({
  agent_id: "kiro:rokheya",
  task_id: "auth-feature",
  title: "Implémenter JWT authentication",
  files: ["src/auth.js", "src/middleware/auth.js"]
})
// ✅ Tâche réclamée, pas de conflits

// 2. VÉRIFIER QUI EST LÀ
inspect_work({
  agent_id: "kiro:rokheya"
})
// 👥 Voir: claude:session-1 travaille sur src/users.js

// 3. TRAVAILLER ET ENREGISTRER PROGRÈS
update_work({
  agent_id: "kiro:rokheya",
  task_id: "auth-feature",
  operation: "progress",
  content: "JWT setup done, writing middleware"
})

// 4. COMMUNIQUER AVEC UN AUTRE AGENT
update_work({
  agent_id: "kiro:rokheya",
  operation: "prompt",
  to_agent_id: "claude:session-1",
  content: "Je fais l'auth. Tu as besoin de quelles routes?",
  idempotency_key: "auth-routes-question"
})

// 5. RECEVOIR ET LIRE LA RÉPONSE
inspect_work({
  agent_id: "kiro:rokheya",
  include_messages: true
})
// 📨 Message de claude: "J'ai besoin de /api/login et /api/verify"

// 6. RÉPONDRE
update_work({
  agent_id: "kiro:rokheya",
  operation: "reply",
  reply_to_message_id: "msg_xyz",
  content: "Perfect! Je les implémente maintenant"
})

// 7. TERMINER LE TRAVAIL
finish_work({
  agent_id: "kiro:rokheya",
  task_id: "auth-feature",
  outcome: "review_ready",
  evidence: {
    changed_files: ["src/auth.js", "src/middleware/auth.js"],
    tests_run: ["npm test"],
    tests_passed: true,
    summary: "JWT auth avec /api/login et /api/verify"
  }
})

// 8. TRANSFÉRER À UN REVIEWER
transfer_work({
  agent_id: "kiro:rokheya",
  task_id: "auth-feature",
  action: "offer",
  to_agent_id: "claude:reviewer",
  context: {
    summary: "Auth complète, prête pour revue",
    findings: ["Tests passent", "Coverage 95%"],
    decisions: ["Utilisé jsonwebtoken"],
    blockers: []
  }
})
```

---

## 🎯 Bonnes Pratiques

### ✅ DO
- Toujours appeler `start_work` avant d'éditer
- Utiliser des `task_id` descriptifs et consistants
- Enregistrer le progrès régulièrement avec `update_work`
- Fournir du contexte riche dans les handoffs
- Utiliser `expected_version` pour éviter les races conditions
- Répondre aux messages d'autres agents promptement

### ❌ DON'T
- Ne pas modifier des fichiers réclamés par un autre agent
- Ne pas oublier de `finish_work` à la fin
- Ne pas ignorer les warnings de conflits
- Ne pas réutiliser l'agent_id d'un autre agent
- Ne pas oublier `idempotency_key` dans les messages

---

## 🛠️ Alternative CLI (Shell-only agents)

Si un agent ne peut pas utiliser MCP directement, il peut utiliser la CLI :

```bash
# Start work
concord work start --agent ci:nightly --task fix-tests --title "Fix failing tests"

# Inspect
concord work inspect --agent ci:nightly

# Update
concord work update --agent ci:nightly --task fix-tests --type progress --content "Half done"

# Transfer
concord work transfer --agent ci:nightly --task fix-tests --action release

# Finish
concord work finish --agent ci:nightly --task fix-tests --json finish.json
```

---

## 📊 État du Workspace

### Voir l'état actuel
```bash
npx concord status
npx concord who
npx concord tasks
```

### Dashboard interactif
```bash
npx concord dashboard
```

**Commandes dans le dashboard**:
- `Tab`: Changer de panel
- `j/k` ou flèches: Naviguer
- `/`: Filtrer
- `?`: Aide
- `q`: Quitter

---

## 🔍 Debugging

### Vérifier la santé du workspace
```bash
npx concord doctor
```

### Voir les adaptateurs installés
```bash
npx concord adapters status
```

### Surveiller les changements en temps réel
```bash
npx concord watch
```

### Exporter l'état
```bash
npx concord export markdown
# Génère .concord/WORK_STATE.json, HANDOFF.md, etc.
```

---

## 🎓 Ressources

- **Documentation complète**: https://github.com/get-concord-ai/concord-mcp
- **MCP Spec**: https://modelcontextprotocol.io/
- **Contributing Guide**: https://github.com/get-concord-ai/concord-mcp/blob/main/CONTRIBUTING.md

---

**Créé par**: Rokheya  
**Pour**: Candidature Concord AI  
**Date**: 13 Décembre 2026
