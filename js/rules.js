/**
 * js/rules.js - Match Rules & Turn State Machine
 * Phase 2, Step 2.1
 * 
 * Invariants:
 * - Best of 5 Rounds (First to 3 Round Wins)
 * - Strict Turn Flow: P1_AIMING -> SIMULATING -> SETTLING -> ROUND_OUTCOME -> NEXT_TURN / ROUND_RESET / MATCH_OVER
 * - Double Drop = Draw & Re-flick (no point awarded)
 * - Edge Survival = Turn Passes to opponent
 * - Safe reset between rounds keeping match score intact
 */

export const MatchState = {
  IDLE: 'IDLE',
  P1_AIMING: 'P1_AIMING',
  OPPONENT_AIMING: 'OPPONENT_AIMING',
  SIMULATING: 'SIMULATING',
  SETTLING: 'SETTLING',
  ROUND_OUTCOME: 'ROUND_OUTCOME',
  ROUND_RESET: 'ROUND_RESET',
  MATCH_OVER: 'MATCH_OVER'
};

export class MatchRules {
  constructor(options = {}) {
    this.targetWins = options.targetWins || 3; // First to 3 wins (Best of 5)
    this.mode = options.mode || 'bot'; // 'bot' | 'pass_and_play'
    
    this.state = MatchState.IDLE;
    this.activeTurn = 'player'; // 'player' | 'opponent'
    this.roundOpener = 'player'; // Alternates opening turn each round (R1: player, R2: opponent...)
    
    this.score = {
      player: 0,
      opponent: 0
    };
    
    this.currentRound = 1;
    this.totalRoundsPlayed = 0;
    this.roundHistory = [];
    this.matchOver = false;
    this.winner = null;

    // Stage twist "double flick": once per round this side flicks twice in a row (main.js setStageTwist)
    this.bonusFlickSide = null; // null | 'player' | 'opponent'
    this.bonusFlickUsed = false;

    // Callbacks
    this.onStateChange = options.onStateChange || null;
    this.onScoreUpdate = options.onScoreUpdate || null;
    this.onRoundComplete = options.onRoundComplete || null;
    this.onMatchComplete = options.onMatchComplete || null;
  }

  startMatch(mode = 'bot') {
    this.mode = mode;
    this.score = { player: 0, opponent: 0 };
    this.currentRound = 1;
    this.totalRoundsPlayed = 0;
    this.roundHistory = [];
    this.matchOver = false;
    this.winner = null;
    this.roundOpener = 'player';
    this.activeTurn = 'player';
    this.bonusFlickUsed = false;
    
    this.setState(MatchState.P1_AIMING);
    if (this.onScoreUpdate) {
      this.onScoreUpdate(this.score.player, this.score.opponent, this.currentRound);
    }
  }

  /** Give one side a second flick in a row, once per round (null = off). Kept across startMatch(). */
  setBonusFlick(side) {
    this.bonusFlickSide = (side === 'player' || side === 'opponent') ? side : null;
    this.bonusFlickUsed = false;
  }

  setState(newState, payload = {}) {
    this.state = newState;
    if (this.onStateChange) {
      this.onStateChange(this.state, payload);
    }
  }

  onFlickExecuted(flicker = 'player') {
    this.setState(MatchState.SIMULATING, { flicker });
  }

  onSettlingStarted() {
    this.setState(MatchState.SETTLING);
  }

  /**
   * Evaluate turn outcome when pens have settled
   * @param {boolean} playerFallen
   * @param {boolean} opponentFallen
   * @returns {object} outcome details
   */
  evaluateTurnOutcome(playerFallen, opponentFallen) {
    this.setState(MatchState.ROUND_OUTCOME);

    // Case 1: Double Drop (Re-flick / Draw)
    if (playerFallen && opponentFallen) {
      const result = {
        type: 'DRAW_REFLICK',
        winner: null,
        message: '⚖️ Dono pens desk se bahar! Round Draw! Re-flick!',
        score: { ...this.score },
        currentRound: this.currentRound,
        reFlick: true,
        matchOver: false
      };
      if (this.onRoundComplete) this.onRoundComplete(result);
      return result;
    }

    const p1Label = this.mode === 'pass_and_play' ? 'Player 1' : 'Player';
    const p2Label = this.mode === 'pass_and_play' ? 'Player 2' : 'Opponent';

    // Case 2: Opponent Knocked Out (Player wins round)
    if (opponentFallen && !playerFallen) {
      this.score.player++;
      this.totalRoundsPlayed++;
      
      const isMatchWin = this.score.player >= this.targetWins;
      if (isMatchWin) {
        this.matchOver = true;
        this.winner = 'player';
        this.setState(MatchState.MATCH_OVER, { winner: 'player' });
      }

      const result = {
        type: isMatchWin ? 'MATCH_WIN_PLAYER' : 'ROUND_WIN_PLAYER',
        winner: 'player',
        message: isMatchWin 
          ? `🏆 MATCH JEET GAYE! ${p1Label} Wins ${this.score.player} - ${this.score.opponent}!` 
          : `🎉 Round ${this.currentRound} ${p1Label} ne jeeta! [${this.score.player} - ${this.score.opponent}]`,
        score: { ...this.score },
        currentRound: this.currentRound,
        reFlick: false,
        matchOver: isMatchWin
      };

      this.roundHistory.push({ round: this.currentRound, winner: 'player' });
      if (!isMatchWin) {
        this.currentRound++;
        this.roundOpener = (this.roundOpener === 'player') ? 'opponent' : 'player';
      }

      if (this.onScoreUpdate) {
        this.onScoreUpdate(this.score.player, this.score.opponent, this.currentRound);
      }
      if (this.onRoundComplete) this.onRoundComplete(result);
      if (isMatchWin && this.onMatchComplete) this.onMatchComplete('player', this.score);
      return result;
    }

    // Case 3: Player Knocked Out (Opponent wins round)
    if (playerFallen && !opponentFallen) {
      this.score.opponent++;
      this.totalRoundsPlayed++;

      const isMatchWin = this.score.opponent >= this.targetWins;
      if (isMatchWin) {
        this.matchOver = true;
        this.winner = 'opponent';
        this.setState(MatchState.MATCH_OVER, { winner: 'opponent' });
      }

      const result = {
        type: isMatchWin ? 'MATCH_WIN_OPPONENT' : 'ROUND_WIN_OPPONENT',
        winner: 'opponent',
        message: isMatchWin 
          ? `💀 MATCH KHATAM! ${p2Label} Wins ${this.score.opponent} - ${this.score.player}!` 
          : `💥 Round ${this.currentRound} ${p2Label} ne jeeta! [${p1Label} ${this.score.player} - ${this.score.opponent} ${p2Label}]`,
        score: { ...this.score },
        currentRound: this.currentRound,
        reFlick: false,
        matchOver: isMatchWin
      };

      this.roundHistory.push({ round: this.currentRound, winner: 'opponent' });
      if (!isMatchWin) {
        this.currentRound++;
        this.roundOpener = (this.roundOpener === 'player') ? 'opponent' : 'player';
      }

      if (this.onScoreUpdate) {
        this.onScoreUpdate(this.score.player, this.score.opponent, this.currentRound);
      }
      if (this.onRoundComplete) this.onRoundComplete(result);
      if (isMatchWin && this.onMatchComplete) this.onMatchComplete('opponent', this.score);
      return result;
    }

    // Case 4a: Double flick - both pens on desk and this side still has its once-per-round bonus flick
    if (this.bonusFlickSide && this.activeTurn === this.bonusFlickSide && !this.bonusFlickUsed) {
      this.bonusFlickUsed = true;
      this.setState(this.activeTurn === 'player' ? MatchState.P1_AIMING : MatchState.OPPONENT_AIMING);
      const bonusLabel = this.activeTurn === 'player' ? p1Label : p2Label;
      const bonus = {
        type: 'BONUS_FLICK',
        winner: null,
        message: `⚡ DOUBLE FLICK! ${bonusLabel} flicks again!`,
        score: { ...this.score },
        currentRound: this.currentRound,
        nextTurn: this.activeTurn,
        bonusFlick: true,
        reFlick: false,
        matchOver: false
      };
      if (this.onRoundComplete) this.onRoundComplete(bonus);
      return bonus;
    }

    // Case 4: Safe Duel - Both Pens on Desk (Turn Passes)
    this.activeTurn = (this.activeTurn === 'player') ? 'opponent' : 'player';
    const nextState = (this.activeTurn === 'player') ? MatchState.P1_AIMING : MatchState.OPPONENT_AIMING;
    this.setState(nextState);

    const activeLabel = this.activeTurn === 'player' ? p1Label : p2Label;
    const result = {
      type: 'TURN_PASS',
      winner: null,
      message: `Round ${this.currentRound} [${this.score.player} - ${this.score.opponent}] - ${activeLabel} ki bari!`,
      score: { ...this.score },
      currentRound: this.currentRound,
      nextTurn: this.activeTurn,
      reFlick: false,
      matchOver: false
    };

    return result;
  }

  prepareNextRound() {
    if (this.matchOver) return;
    this.bonusFlickUsed = false; // the double flick comes back every round (and after a re-flick)
    this.setState(MatchState.ROUND_RESET);
    this.activeTurn = this.roundOpener || 'player';
    this.setState(this.activeTurn === 'player' ? MatchState.P1_AIMING : MatchState.OPPONENT_AIMING);
  }

  /**
   * Time foul: the side that timed out loses the round.
   * Same bookkeeping as a knockout in evaluateTurnOutcome (score, totalRoundsPlayed, roundHistory,
   * MATCH_OVER state and the onScoreUpdate / onRoundComplete / onMatchComplete callbacks).
   * @param {'P1'|'P2'|'BOT'} timedOutTurn
   */
  awardFoulPoint(timedOutTurn) {
    if (this.matchOver) {
      return { winner: this.winner, type: 'MATCH_ALREADY_OVER', message: '', score: { ...this.score }, currentRound: this.currentRound, reFlick: false, matchOver: true };
    }
    const is2P = this.mode === 'pass_and_play';
    const p1Label = is2P ? "Player 1" : "Player";
    const p2Label = is2P ? "Player 2" : "Opponent";
    const winner = (timedOutTurn === 'P1') ? 'opponent' : 'player';

    this.setState(MatchState.ROUND_OUTCOME, { reason: 'TIME_OUT' });
    this.score[winner]++;
    this.totalRoundsPlayed++;
    const isMatchWin = this.score[winner] >= this.targetWins;
    if (isMatchWin) {
      this.matchOver = true;
      this.winner = winner;
      this.setState(MatchState.MATCH_OVER, { winner, reason: 'TIME_OUT' });
    }

    let message;
    if (winner === 'player') {
      message = isMatchWin
        ? `🏆 ${p1Label} Wins Match on Time Foul! [${this.score.player} - ${this.score.opponent}]`
        : `⚡ ${p1Label} won round (Rival timed out)! [${this.score.player} - ${this.score.opponent}]`;
    } else {
      message = isMatchWin
        ? `💀 ${p2Label} Wins Match on Time Foul! [${this.score.opponent} - ${this.score.player}]`
        : `⚡ ${p2Label} won round (${p1Label} timed out)! [${p1Label} ${this.score.player} - ${this.score.opponent}]`;
    }

    const result = {
      winner,
      type: isMatchWin ? (winner === 'player' ? 'MATCH_WIN_PLAYER' : 'MATCH_WIN_OPPONENT')
                       : (winner === 'player' ? 'ROUND_WIN_PLAYER' : 'ROUND_WIN_OPPONENT'),
      message,
      reason: 'TIME_OUT',
      score: { ...this.score },
      currentRound: this.currentRound,
      reFlick: false,
      matchOver: isMatchWin
    };

    this.roundHistory.push({ round: this.currentRound, winner, reason: 'TIME_OUT' });
    if (!isMatchWin) {
      this.currentRound++;
      this.roundOpener = (this.roundOpener === 'player') ? 'opponent' : 'player';
    }

    if (this.onScoreUpdate) {
      this.onScoreUpdate(this.score.player, this.score.opponent, this.currentRound);
    }
    if (this.onRoundComplete) this.onRoundComplete(result);
    if (isMatchWin && this.onMatchComplete) this.onMatchComplete(winner, this.score);
    return result;
  }

  isInteractionAllowed(side) {
    if (this.matchOver) return false;
    if (this.state === MatchState.P1_AIMING && side === 'player') return true;
    if (this.state === MatchState.OPPONENT_AIMING && side === 'opponent' && this.mode === 'pass_and_play') return true;
    return false;
  }

  getScoreSummary() {
    return {
      player: this.score.player,
      opponent: this.score.opponent,
      currentRound: this.currentRound,
      targetWins: this.targetWins,
      matchOver: this.matchOver,
      winner: this.winner
    };
  }
}
