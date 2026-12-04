import { type Xash3D } from 'xash3d-fwgs';

/**
 * Gamepad support for the browser Gamepad API.
 *
 * The Xash engine already ships full joystick support (SDL GameController,
 * analog movement/look, `LTRIGGER`/`RTRIGGER` key names, default binds), but
 * in the browser SDL's Emscripten joystick driver reports raw Gamepad API
 * state with name-derived GUIDs, so no pad ever matches SDL's built-in
 * controller database and the pad stays unrecognized.
 *
 * The engine's `Platform_JoyInit` feeds `controllermappings.txt` from its
 * search path to `SDL_GameControllerAddMappingsFromRW`, and a mapping whose
 * GUID is `default` becomes the fallback for any controller. Writing that
 * file into the game dir before `xash.main()` is all that is needed to make
 * browser gamepads work.
 */

export const CONTROLLER_MAPPINGS_FILENAME = 'controllermappings.txt';

/**
 * SDL GameController mapping for the W3C standard gamepad layout (buttons
 * 0-3 face, 4/5 bumpers, 6/7 triggers, 8/9 back/start, 10/11 stick clicks,
 * 12-15 D-pad, axes 0-3 sticks), which every modern browser reports.
 *
 * The extra `lefttrigger:+a4` / `righttrigger:+a5` entries fall back to
 * trigger axes (Firefox' old non-standard layout and some DirectInput pads);
 * SDL keeps one binding per input type, so both forms can coexist.
 *
 * The engine feeds this file to `SDL_GameControllerAddMappingsFromRW`, and
 * SDL only accepts lines whose `platform:` field matches the build (a
 * line without the field is silently ignored), so the mapping is written
 * both with `platform:Emscripten` and without it.
 */
const MAPPING_FIELDS =
  'a:b0,b:b1,x:b2,y:b3,' +
  'leftshoulder:b4,rightshoulder:b5,' +
  'lefttrigger:b6,righttrigger:b7,' +
  'back:b8,start:b9,' +
  'leftstick:b10,rightstick:b11,' +
  'dpup:b12,dpdown:b13,dpleft:b14,dpright:b15,' +
  'leftx:a0,lefty:a1,rightx:a2,righty:a3,' +
  'lefttrigger:+a4,righttrigger:+a5,';

export const BROWSER_GAMEPAD_MAPPING =
  `default,*,platform:Emscripten,${MAPPING_FIELDS}\n` +
  `default,*,${MAPPING_FIELDS}\n`;

export type GamepadPreset = 'xbox360' | 'steam-standard';

export interface GamepadPresetDefinition {
  name: string;
  description: string;
  commands: string[];
}

// Key names come from the engine's key table: A_BUTTON/B_BUTTON/X_BUTTON/
// Y_BUTTON, BACK, START, STICK1/STICK2, L1_BUTTON/R1_BUTTON,
// DPAD_UP/DOWN/LEFT/RIGHT and LTRIGGER/RTRIGGER (the analog trigger keys).
export const GAMEPAD_PRESETS: Record<GamepadPreset, GamepadPresetDefinition> =
  {
    // The Half-Life "joystick.cfg for an Xbox 360 controller" posted on the
    // Half-Life steam forums, translated to the engine's key names. The post's
    // binds were left empty and its triggers ("LTRIG", "L_TRIG",
    // "LEFT_TRIGGER", ...) never worked: on this engine the trigger axes are
    // already converted to the LTRIGGER/RTRIGGER keys, so they just bind.
    xbox360: {
      name: 'Xbox 360 (forum joystick.cfg)',
      description:
        'The classic HL1 Xbox 360 joystick.cfg translated, with working triggers.',
      commands: [
        'bind A_BUTTON "+jump"',
        'bind B_BUTTON "+use"',
        'bind X_BUTTON "+reload"',
        'bind Y_BUTTON "impulse 100"',
        'bind BACK "pause"',
        'bind START "escape"',
        'bind STICK1 "+speed"',
        'bind STICK2 "+duck"',
        'bind L1_BUTTON "+duck"',
        'bind R1_BUTTON "+attack"',
        'bind DPAD_UP "impulse 201"',
        'bind DPAD_DOWN "lastinv"',
        'bind DPAD_LEFT "invprev"',
        'bind DPAD_RIGHT "invnext"',
        // Triggers: the missing piece of the forum config.
        'bind LTRIGGER "+attack2"',
        'bind RTRIGGER "+attack"',
        // joyforwardsensitivity -0.75 / joysidesensitivity 0.75 (the sign is
        // HL1's dinput axis convention; the engine already points the stick
        // the right way).
        'joy_forward 0.75',
        'joy_side 0.75',
        // joyyawsensitivity/joypitchsensitivity 0.9 on HL1's relative axes is
        // 0.9 * 180 degrees per second at full stick.
        'joy_yaw 162',
        'joy_pitch 162',
        // joyforwardthreshold 0.2 / joysidethreshold, joyyawthreshold,
        // joypitchthreshold 0.15, in engine units (32767 = full stick).
        'joy_forward_deadzone 6554',
        'joy_side_deadzone 4915',
        'joy_pitch_deadzone 4915',
        'joy_yaw_deadzone 4915',
        // Not translatable (no engine equivalent): joyadvanced, joyadvaxis*
        // (left stick moves, right stick looks), joyname, joyadvancedupdate,
        // +jlook (joystick look is always on), sv_aim 1 (already 1).
      ],
    },

    // Mirror of Valve's official "Standard Layout" for generic/Xbox pads
    // (steam://controllerconfig/70/581723296, Half-Life app 70), game set:
    // A=SPACE jump, B=LEFT_CONTROL crouch, X=E use, Y=R reload, LT=mouse
    // right, RT=mouse left, LS click=LEFT_SHIFT sprint, RS click=F
    // flashlight, D-pad=weapon wheel/slots, LB/RB=weapon cycle + fire,
    // Back=ESCAPE menu, Start=F flashlight. The menu set is handled by the
    // engine's own menu navigation (A=enter, B=back, D-pad=arrows).
    'steam-standard': {
      name: 'Standard (Valve Steam layout)',
      description:
        "Valve's official Half-Life Standard Layout (generic/Xbox pads).",
      commands: [
        'bind A_BUTTON "+jump"',
        'bind B_BUTTON "+duck"',
        'bind X_BUTTON "+use"',
        'bind Y_BUTTON "+reload"',
        'bind LTRIGGER "+attack2"',
        'bind RTRIGGER "+attack"',
        'bind STICK1 "+speed"',
        'bind STICK2 "impulse 100"',
        'bind DPAD_UP "invprev"',
        'bind DPAD_DOWN "invnext"',
        'bind DPAD_LEFT "slot1;+attack"',
        'bind DPAD_RIGHT "lastinv"',
        'bind L1_BUTTON "invprev;+attack"',
        'bind R1_BUTTON "invnext;+attack"',
        'bind BACK "escape"',
        'bind START "impulse 100"',
      ],
    },
  };

/**
 * Write `controllermappings.txt` into the engine's file system so
 * `Platform_JoyInit` picks it up on startup. Must run before `xash.main()`.
 */
export function writeGamepadMapping(xash: Xash3D, baseDir: string): void {
  xash.em.FS.mkdirTree(baseDir);
  xash.em.FS.writeFile(
    baseDir + CONTROLLER_MAPPINGS_FILENAME,
    BROWSER_GAMEPAD_MAPPING,
  );
}

/**
 * Apply a preset's binds and joystick cvars through the privileged console.
 * Run after the engine has finished loading so it overrides `config.cfg`.
 */
export function applyGamepadPreset(xash: Xash3D, preset: GamepadPreset): void {
  const definition = GAMEPAD_PRESETS[preset] ?? GAMEPAD_PRESETS.xbox360;
  for (const command of definition.commands) {
    xash.Cmd_ExecuteString(command);
  }
}
