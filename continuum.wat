;; Continuum | hand-written WebAssembly
;; Distances are local to each scene. The scale interpolates in log10 metres.
(module
 (import "math" "sin" (func $sin (param f64) (result f64)))
 (import "math" "cos" (func $cos (param f64) (result f64)))
 (import "math" "exp" (func $exp (param f64) (result f64)))
 (import "math" "log" (func $log (param f64) (result f64)))
 (memory (export "memory") 160)
 (global $x (export "position") (mut f64) (f64.const 6))
 (global $goal (export "target") (mut f64) (f64.const 6))
 (global $yaw (export "yaw") (mut f64) (f64.const 0))
 (global $pitch (export "pitch") (mut f64) (f64.const 0))
 (global $az (mut f64) (f64.const 0))
 (global $el (mut f64) (f64.const 0))
 (global $seed (mut i32) (i32.const 398175))
 (global $ptr (mut i32) (i32.const 0))
 ;; Up to 128 Float64 reference lengths precede helix data at byte 1024.
 (global $last (mut f64) (f64.const 1))
 (func (export "setup") (param $n f64) (param $start f64)
  local.get $n global.set $last
  local.get $start global.set $x local.get $start global.set $goal)
 ;; A fixed comoving separation scales with the cosmological scale factor.
 (func (export "separation") (param $i i32)(param $a f64)(result f64)
  local.get $i call $length local.get $a f64.mul)
 (func (export "seek") (param $g f64)
  local.get $g f64.const -0.31 f64.max global.get $last f64.const 0.34 f64.add f64.min global.set $goal)
 ;; Wavelength in the selected medium, in metres.
 (func (export "wavelength") (param $speed f64)(param $hz f64)(result f64)
  local.get $speed local.get $hz f64.div)
 (func (export "orbit") (param $dx f64)(param $dy f64)
  global.get $az local.get $dx f64.add global.set $az
  global.get $el local.get $dy f64.add f64.const -1.54 f64.max f64.const 1.54 f64.min global.set $el)
 (func (export "reset")
  f64.const 0 global.set $az f64.const 0 global.set $el)
 (func $lerp (param $a f64)(param $b f64)(param $f f64)(result f64)
  local.get $a local.get $b local.get $a f64.sub local.get $f f64.mul f64.add)
 (func (export "tick") (param $dt f64)(result f64)
  (local $f f64)(local $i i32)(local $p f64)
  f64.const 1 local.get $dt f64.const -12 f64.mul call $exp f64.sub local.set $f
  global.get $x global.get $goal local.get $f call $lerp global.set $x
  global.get $pitch global.get $el local.get $f call $lerp global.set $pitch
  global.get $yaw global.get $az local.get $f call $lerp global.set $yaw
  global.get $x f64.const 0 f64.max global.get $last f64.min local.tee $p
  global.get $last f64.const 1 f64.sub f64.min i32.trunc_f64_u local.set $i
  local.get $i call $length call $log
  local.get $i i32.const 1 i32.add call $length call $log
  local.get $p local.get $i f64.convert_i32_u f64.sub call $lerp
  f64.const 2.302585092994046 f64.div)
 (func $length (param $i i32)(result f64)
  local.get $i i32.const 3 i32.shl f64.load)
 ;; Ratio in whichever direction fits the shorter length into the longer one.
 (func (export "compare") (param $i i32)(param $height f64)(result f64)
  local.get $i call $length local.get $height f64.div
  local.get $height local.get $i call $length f64.div f64.max)
 ;; True Scale. The camera coordinate is -log10(metres per reference span).
 ;; A single camera sets the projected span for every subject in the pair.
 ;; Keep the entire calculation in f64, even across 62 orders of magnitude.
 (func (export "project") (param $i i32)(param $camera f64)(param $pixels f64)(result f64)
  local.get $camera f64.const 2.302585092994046 f64.mul call $exp
  local.get $i call $length f64.mul local.get $pixels f64.mul)
 ;; Common ruler for the two visible references, with no minimum size.
 (func (export "sharedSpan") (param $pixels f64)(param $long f64)(param $short f64)(result f64)
  local.get $short local.get $long f64.div local.get $pixels f64.mul)
 ;; Magnification and opacity of overlapping layers.
 (func (export "zoom") (param $i f64)(result f64)
  global.get $x local.get $i f64.sub f64.const 2.45 f64.mul call $exp)
 (func (export "weight") (param $i f64)(result f64)(local $q f64)
  global.get $x local.get $i f64.sub f64.abs f64.const 0.24 f64.sub
  f64.const 0.52 f64.div f64.const 0 f64.max f64.const 1 f64.min local.set $q
  f64.const 1 local.get $q local.get $q f64.mul f64.const 3 f64.const 2 local.get $q f64.mul f64.sub f64.mul f64.sub)
 ;; xorshift32 for reproducible render data
 (func $bits (result i32)(local $r i32)
  global.get $seed global.get $seed i32.const 13 i32.shl i32.xor local.tee $r
  local.get $r i32.const 17 i32.shr_u i32.xor local.tee $r
  local.get $r i32.const 5 i32.shl i32.xor global.set $seed global.get $seed)
 (func $rand (result f64) call $bits f64.convert_i32_u f64.const 0.00000000023283064365386963 f64.mul)
 (func $gauss (result f64) call $rand call $rand f64.add call $rand f64.add call $rand f64.add f64.const 2 f64.sub)
 ;; 128^3 volume begins at 65536
 (func (export "noise") (local $a i32)
  i32.const 65536 local.set $a
  loop $again
   local.get $a call $bits i32.store
   local.get $a i32.const 4 i32.add local.tee $a i32.const 2162688 i32.lt_u br_if $again
  end)
 (func $put (param $x f64)(param $y f64)(param $z f64)(param $temp f64)(param $power f64)
  global.get $ptr local.get $x f32.demote_f64 f32.store
  global.get $ptr local.get $y f32.demote_f64 f32.store offset=4
  global.get $ptr local.get $z f32.demote_f64 f32.store offset=8
  global.get $ptr local.get $temp f32.demote_f64 f32.store offset=12
  global.get $ptr local.get $power f32.demote_f64 f32.store offset=16
  global.get $ptr i32.const 20 i32.add global.set $ptr)
 (func $galaxy (local $r f64)(local $a f64)(local $t f64)(local $h f64)
  call $rand local.tee $r local.get $r f64.mul f64.const 1.55 f64.mul f64.const 0.005 f64.add local.set $r
  local.get $r f64.const 0.16 f64.add call $log f64.const 3.22 f64.mul
  call $bits i32.const 3 i32.and f64.convert_i32_u f64.const 1.5707963268 f64.mul f64.add
  call $gauss f64.const 0.22 f64.const 0.04 local.get $r f64.div f64.add f64.mul f64.add local.set $a
  call $rand f64.const 0.23 f64.lt if call $rand f64.const 6.283185 f64.mul local.set $a end
  local.get $r f64.const -5 f64.mul call $exp local.set $t
  call $gauss f64.const 0.034 local.get $t f64.const 0.14 f64.mul f64.add f64.mul local.set $h
  local.get $r local.get $a call $cos f64.mul local.get $h local.get $r local.get $a call $sin f64.mul
  call $rand f64.const 0.72 f64.mul local.get $t f64.add
  call $rand call $put)
 ;; Hydrogen 1s radial probability ~ r^2 exp(-2r/a). Sample a gamma distribution.
 (func $cloud (local $r f64)(local $a f64)(local $z f64)(local $s f64)
  call $rand call $rand f64.mul call $rand f64.mul call $log f64.const -0.25 f64.mul local.set $r
  call $rand f64.const 6.283185307 f64.mul local.set $a
  call $rand f64.const 2 f64.mul f64.const 1 f64.sub local.set $z
  f64.const 1 local.get $z local.get $z f64.mul f64.sub f64.sqrt local.get $r f64.mul local.set $s
  local.get $a call $cos local.get $s f64.mul local.get $a call $sin local.get $s f64.mul local.get $z local.get $r f64.mul
  local.get $r call $rand call $put)
 ;; Curved filaments between nodes of a jittered cosmic lattice.
 (func $node (param $i i32)(param $k i32)(result f64)
  local.get $i local.get $k i32.shr_u i32.const 7 i32.and f64.convert_i32_u f64.const 3.5 f64.sub
  local.get $i f64.convert_i32_u f64.const 732.316 f64.mul local.get $k f64.convert_i32_u f64.add call $sin f64.const 0.47 f64.mul f64.add)
 (func $fil (param $i i32)(param $j i32)(param $k i32)(param $f f64)(param $s f64)(result f64)
  local.get $i local.get $k call $node local.get $j local.get $k call $node local.get $f call $lerp
  local.get $s local.get $i local.get $k i32.add f64.convert_i32_u call $sin f64.mul f64.add
  call $gauss call $rand f64.mul f64.const 0.125 f64.mul f64.add f64.const 0.5 f64.mul)
 (func $web (local $i i32)(local $j i32)(local $f f64)(local $s f64)
  call $bits i32.const 511 i32.and local.set $i
  local.get $i i32.const 1 call $bits i32.const 3 i32.rem_u i32.const 3 i32.mul i32.shl i32.add local.set $j
  call $rand local.tee $f local.get $f f64.mul local.set $f
  local.get $f f64.const 3.14159 f64.mul call $sin f64.const 0.185 f64.mul local.set $s
  local.get $i local.get $j i32.const 0 local.get $f local.get $s call $fil
  local.get $i local.get $j i32.const 3 local.get $f local.get $s call $fil
  local.get $i local.get $j i32.const 6 local.get $f local.get $s call $fil
  call $rand call $rand call $put)
 (func (export "points") (param $type i32)(param $n i32)
  i32.const 2162688 global.set $ptr
  loop $more
   local.get $type i32.eqz if call $web else
    local.get $type i32.const 1 i32.eq if call $galaxy else call $cloud end
   end
   local.get $n i32.const 1 i32.sub local.tee $n br_if $more
  end)
 ;; Base-pair centers and complementary helical backbones. 10.5 pairs/turn.
 (func (export "helix") (local $i i32)(local $a f64)(local $x f64)(local $y f64)(local $z f64)
  i32.const 1024 global.set $ptr
  loop $more
   local.get $i f64.convert_i32_u f64.const 22 f64.sub local.tee $y f64.const 0.5983986 f64.mul local.set $a
   local.get $y f64.const 0.14 f64.mul local.set $y
   local.get $a call $sin f64.const 0.419 f64.mul local.set $x
   local.get $a call $cos f64.const 0.419 f64.mul local.set $z
   local.get $x local.get $y local.get $z f64.const 0 call $rand call $put
   local.get $x f64.neg local.get $y local.get $z f64.neg f64.const 1 call $rand call $put
   local.get $i i32.const 1 i32.add local.tee $i i32.const 45 i32.lt_u br_if $more
  end)
)
