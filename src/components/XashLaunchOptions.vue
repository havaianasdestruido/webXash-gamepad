<template>
  <div class="window no-resize" name="Launch Options">
    <div class="box">
      <div class="options">
        <label for="fullscreen">
          <input
            id="fullscreen"
            v-model="fullScreen"
            name="fullscreen"
            type="checkbox"
          />
          Fullscreen
        </label>
        <label for="cheats">
          <input
            id="cheats"
            v-model="enableCheats"
            name="cheats"
            type="checkbox"
          />
          sv_cheats 1
        </label>
        <label for="console">
          <input
            id="console"
            v-model="enableConsole"
            name="console"
            type="checkbox"
          />
          Console
        </label>
        <label for="gamepad">
          <input
            id="gamepad"
            v-model="gamepadEnabled"
            name="gamepad"
            type="checkbox"
          />
          Gamepad
        </label>
        <select
          v-if="gamepadEnabled"
          v-model="gamepadPreset"
          class="gamepad-preset"
          aria-label="Gamepad preset"
        >
          <option
            v-for="(preset, key) in GAMEPAD_PRESETS"
            :key="key"
            :value="key"
          >
            {{ preset.name }}
          </option>
        </select>
      </div>
      <input v-model="launchOptions" class="xash-launch-options" type="text" />
    </div>
  </div>
</template>

<script setup lang="ts">
  import { useXashStore } from '/@/stores/store';
  import { GAMEPAD_PRESETS } from '/@/services/gamepad.ts';
  import { storeToRefs } from 'pinia';

  const store = useXashStore();
  const {
    launchOptions,
    fullScreen,
    enableConsole,
    enableCheats,
    gamepadEnabled,
    gamepadPreset,
  } = storeToRefs(store);
</script>

<style scoped lang="scss">
  .xash-launch-options {
    width: 100%;
  }

  .options {
    display: flex;
    flex-direction: column;
    margin-bottom: 16px;

    label {
      cursor: pointer;
    }
  }

  .gamepad-preset {
    margin-left: 16px;
    margin-top: 4px;
  }
</style>
