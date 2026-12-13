/**
 * Démonstration Concord MCP
 * Application collaborative développée avec coordination multi-agents
 * 
 * @author Rokheya
 * @date 2026-12-13
 */

class TaskManager {
  constructor() {
    this.tasks = [];
    this.agents = new Map();
  }

  /**
   * Enregistre un agent dans le système
   * Simule ce que Concord MCP fait avec start_work
   */
  registerAgent(agentId, agentType) {
    this.agents.set(agentId, {
      id: agentId,
      type: agentType,
      status: 'active',
      claimedFiles: [],
      lastSeen: new Date()
    });
    console.log(`✅ Agent enregistré: ${agentId} (${agentType})`);
    return this.agents.get(agentId);
  }

  /**
   * Réclame un fichier pour éviter les conflits
   * Simule la détection de conflits de Concord
   */
  claimFile(agentId, filePath) {
    // Vérifier si un autre agent a déjà réclamé ce fichier
    for (const [otherId, agent] of this.agents.entries()) {
      if (otherId !== agentId && agent.claimedFiles.includes(filePath)) {
        console.log(`⚠️  CONFLIT: ${filePath} est déjà réclamé par ${otherId}`);
        return {
          success: false,
          conflict: true,
          owner: otherId
        };
      }
    }

    // Réclamer le fichier
    const agent = this.agents.get(agentId);
    if (agent) {
      agent.claimedFiles.push(filePath);
      console.log(`🔒 ${agentId} a réclamé: ${filePath}`);
      return {
        success: true,
        conflict: false
      };
    }

    return { success: false, error: 'Agent non trouvé' };
  }

  /**
   * Envoie un message d'un agent à un autre
   * Simule update_work avec operation: "prompt"
   */
  sendMessage(fromAgent, toAgent, message) {
    console.log(`\n📨 Message de ${fromAgent} → ${toAgent}:`);
    console.log(`   "${message}"\n`);
    
    return {
      success: true,
      messageId: `msg_${Date.now()}`,
      from: fromAgent,
      to: toAgent,
      timestamp: new Date()
    };
  }

  /**
   * Transfère une tâche d'un agent à un autre
   * Simule transfer_work
   */
  transferTask(fromAgent, toAgent, taskDescription, files) {
    console.log(`\n🤝 TRANSFERT DE TÂCHE:`);
    console.log(`   De: ${fromAgent}`);
    console.log(`   À: ${toAgent}`);
    console.log(`   Tâche: ${taskDescription}`);
    console.log(`   Fichiers: ${files.join(', ')}`);
    
    // Libérer les fichiers de l'ancien agent
    const oldAgent = this.agents.get(fromAgent);
    if (oldAgent) {
      files.forEach(file => {
        const index = oldAgent.claimedFiles.indexOf(file);
        if (index > -1) {
          oldAgent.claimedFiles.splice(index, 1);
        }
      });
    }

    // Transférer au nouvel agent
    const newAgent = this.agents.get(toAgent);
    if (newAgent) {
      newAgent.claimedFiles.push(...files);
    }

    return {
      success: true,
      handoffId: `handoff_${Date.now()}`,
      timestamp: new Date()
    };
  }

  /**
   * Affiche l'état actuel du workspace
   * Simule concord status
   */
  showStatus() {
    console.log('\n' + '='.repeat(60));
    console.log('📊 ÉTAT DU WORKSPACE CONCORD');
    console.log('='.repeat(60));
    
    console.log('\n👥 Agents actifs:');
    for (const [id, agent] of this.agents.entries()) {
      console.log(`   • ${id} (${agent.type})`);
      if (agent.claimedFiles.length > 0) {
        console.log(`     Fichiers: ${agent.claimedFiles.join(', ')}`);
      }
    }

    console.log('\n' + '='.repeat(60) + '\n');
  }
}

// Démonstration du workflow
function demonstrateConcordWorkflow() {
  console.log('\n🎯 DÉMONSTRATION CONCORD MCP\n');
  console.log('Simulation de collaboration entre agents IA...\n');

  const manager = new TaskManager();

  // Scénario 1: Deux agents veulent modifier le même fichier
  console.log('--- Scénario 1: Détection de conflit ---');
  manager.registerAgent('kiro:session-1', 'Kiro');
  manager.registerAgent('claude:session-2', 'Claude Code');
  
  manager.claimFile('kiro:session-1', 'src/app.js');
  manager.claimFile('claude:session-2', 'src/app.js'); // Conflit!

  // Scénario 2: Résolution par communication
  console.log('\n--- Scénario 2: Résolution par message ---');
  manager.sendMessage(
    'claude:session-2',
    'kiro:session-1',
    'Je peux prendre src/api.js à la place? Tu as besoin de quelles routes?'
  );
  
  manager.sendMessage(
    'kiro:session-1',
    'claude:session-2',
    'Oui parfait! J\'ai besoin de GET /users et POST /users. Merci!'
  );

  manager.claimFile('claude:session-2', 'src/api.js'); // Pas de conflit

  // Scénario 3: Transfert de tâche
  console.log('\n--- Scénario 3: Transfert de tâche ---');
  manager.transferTask(
    'kiro:session-1',
    'claude:session-2',
    'Implémenter l\'authentification',
    ['src/app.js']
  );

  // Afficher l'état final
  manager.showStatus();
}

// Lancer la démonstration
if (require.main === module) {
  demonstrateConcordWorkflow();
}

module.exports = { TaskManager };
