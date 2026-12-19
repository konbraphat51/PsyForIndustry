<script setup lang="ts">
import StageCard from '../components/StageCard.vue';
import { TOOL_NAME, TOOL_TAGLINE } from '../config';
</script>

<template>
  <h1>{{ TOOL_NAME }}</h1>
  <p>{{ TOOL_TAGLINE }}</p>
  <p class="muted">所要時間の目安：全体で 5〜10 分（デモ版）。各ステージには単独で入れます。</p>

  <StageCard no="1" title="予想ゲーム「どっちが勝った？」" to="/stage1" minutes="約 3 分">
    A 案と B 案、勝つのはどちらか？自分の勘と「会場平均」を比べます。
  </StageCard>
  <StageCard no="2" title="体験「言ったこと vs やったこと」" to="/stage2" minutes="約 3 分">
    好みの選択と、その理由を振り返る体験。最後に必ず種明かしします。
  </StageCard>
  <StageCard no="3" title="意思決定メモのデバッグ" to="/stage3" minutes="約 3 分">
    社内メモの「怪しい文」を探し、4 つの問いのどれに当たるか分類します。
  </StageCard>

  <div class="row" style="margin: 14px 0">
    <RouterLink to="/stage1" class="btn primary">1 から通しで進める</RouterLink>
    <RouterLink to="/summary" class="btn">まとめを見る</RouterLink>
  </div>

  <div class="card">
    <h3>判断の前の 4 つの問い</h3>
    <ul>
      <li><strong>比較</strong>：何と比べたか</li>
      <li><strong>対象</strong>：誰で試したか</li>
      <li><strong>指標</strong>：何を測ったか</li>
      <li><strong>回数</strong>：何回試したか</li>
    </ul>
  </div>

  <StageCard no="0" title="事前診断" planned>本番版で追加予定。</StageCard>
  <StageCard no="4" title="検証プランづくり" planned>本番版で追加予定。</StageCard>
</template>
