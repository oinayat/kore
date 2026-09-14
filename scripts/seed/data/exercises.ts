export type ExerciseSeed = {
  key: string;
  name: string;
  description: string;
};

/**
 * The exercise library. Exercises are defined once here (name + technique
 * cues) and prescribed with per-workout sets/reps/rest in programmes.ts.
 * Keys are stable identifiers used for relationship resolution at seed time.
 */
export const exercisesData: ExerciseSeed[] = [
  {
    key: "squat",
    name: "Barbell Back Squat",
    description:
      "Brace hard and set the bar on your upper traps. Break at the hips and knees together, descend until hip crease is level with the knee, then drive the floor away and keep the chest tall on the way up.",
  },
  {
    key: "deadlift",
    name: "Conventional Deadlift",
    description:
      "Bar over midfoot, shins an inch from the bar. Take the slack out, wedge your hips down, and push the floor away with the bar glued to your legs. Finish tall — don't lean back at the top.",
  },
  {
    key: "rdl",
    name: "Romanian Deadlift",
    description:
      "Soft knees, hinge at the hips and push your glutes back. Lower until you feel a strong hamstring stretch (usually mid-shin), then squeeze the glutes to stand. Keep the bar close to the legs throughout.",
  },
  {
    key: "bench",
    name: "Barbell Bench Press",
    description:
      "Feet planted, shoulder blades retracted and tucked down. Touch the bar to the lower chest with elbows around 45 degrees, then press up and slightly back over the shoulder line.",
  },
  {
    key: "row",
    name: "Bent-Over Barbell Row",
    description:
      "Hinge to about 45 degrees and let the bar hang under the shoulders. Pull to the lower ribcage, squeezing the shoulder blades together, without jerking the torso upright.",
  },
  {
    key: "ohp",
    name: "Overhead Press",
    description:
      "Start with the bar on the front delts, ribs stacked over pelvis. Press straight up, moving the head back out of the way, and finish with the bar over midfoot — not in front of it.",
  },
  {
    key: "lunges",
    name: "Walking Lunge",
    description:
      "Take a long controlled stride and drop the back knee toward the floor, torso upright. Drive through the front heel to step through. Keep the front knee tracking over the toes.",
  },
  {
    key: "split-squat",
    name: "Rear-Foot-Elevated Split Squat",
    description:
      "Rear foot on a bench, most of your weight through the front leg. Lower until the back knee brushes the floor, staying tall through the torso — this should feel like a single-leg squat, not a stretch.",
  },
  {
    key: "goblet-squat",
    name: "Goblet Squat",
    description:
      "Hold a kettlebell or dumbbell at chest height, elbows tucked inside the knees. Sit straight down between the knees, keeping the chest proud, and stand tall without letting the weight drift forward.",
  },
  {
    key: "step-up",
    name: "Box Step-Up",
    description:
      "Place one foot on a knee-height box and drive through that leg only — no push-off from the back foot. Step down under control and alternate legs.",
  },
  {
    key: "kb-swing",
    name: "Kettlebell Swing",
    description:
      "It's a hinge, not a squat: snap the hips forward and let the bell float to chest height. The arms stay relaxed — the glutes do the work. Exhale sharply at the top.",
  },
  {
    key: "farmer-carry",
    name: "Farmer's Carry",
    description:
      "Pick up heavy dumbbells or kettlebells, stand tall, and walk with short, quick steps. Keep the shoulders down and the ribcage stacked — think 'proud chest, quiet steps'.",
  },
  {
    key: "mountain-climber",
    name: "Mountain Climber",
    description:
      "From a strong plank, drive one knee toward the chest at a controlled pace. Keep the hips level and low — if your backside rises, slow down and reset.",
  },
  {
    key: "push-up",
    name: "Push-Up",
    description:
      "Hands under the shoulders, body in one straight line. Lower until the chest is a fist's height from the floor, elbows around 45 degrees, then press away. Elevate the hands if form breaks down.",
  },
  {
    key: "chin-up",
    name: "Chin-Up",
    description:
      "Underhand grip, hang with active shoulders. Pull until your chin clears the bar while driving the elbows down to the ribs. Lower under control — don't drop from the top.",
  },
  {
    key: "lat-pulldown",
    name: "Lat Pulldown",
    description:
      "Grip slightly wider than the shoulders, lean back a few degrees. Lead with the elbows and pull the bar to the top of the chest without shrugging. Control the stretch at the top of every rep.",
  },
  {
    key: "face-pull",
    name: "Face Pull",
    description:
      "Set the rope at eye level. Pull toward your forehead while externally rotating so the knuckles finish beside your ears. This builds the rear delts and upper back that keep shoulders healthy.",
  },
  {
    key: "hip-thrust",
    name: "Barbell Hip Thrust",
    description:
      "Shoulder blades on a bench, bar over the hip crease. Drive through the heels until the hips fully lock out with a vertical shin and ribs down. Pause a beat at the top, then lower with control.",
  },
  {
    key: "glute-bridge",
    name: "Glute Bridge",
    description:
      "Feet flat, knees bent. Tuck the pelvis under slightly, then lift the hips until the body is straight from knees to shoulders. Exhale at the top and feel the glutes — not the lower back — doing the work.",
  },
  {
    key: "plank",
    name: "Plank",
    description:
      "Elbows under the shoulders, straight line from head to heels. Squeeze glutes, brace the abs, and push the floor away. Quality beats duration — stop when the hips start to sag.",
  },
  {
    key: "side-plank",
    name: "Side Plank",
    description:
      "Stack the feet, elbow under the shoulder, and lift the hips into a straight line. Keep the ribcage down and breathe steadily. 20–30 controlled seconds each side beats a sloppy minute.",
  },
  {
    key: "dead-bug",
    name: "Dead Bug",
    description:
      "Lie on your back with knees at 90 degrees. Press the lower back gently into the floor, then slowly lower one arm and the opposite heel. The moment the back arches, shorten the range.",
  },
  {
    key: "bird-dog",
    name: "Bird Dog",
    description:
      "From all fours, reach one arm forward and the opposite leg back until both are level with your torso. Keep the hips square — imagine balancing a cup of water on your lower back.",
  },
  {
    key: "pallof-press",
    name: "Pallof Press",
    description:
      "Stand side-on to a cable or band at chest height. Press straight out and resist the twist — the abs, not the arms, stop the rotation. Slowly return and repeat.",
  },
  {
    key: "cat-cow",
    name: "Cat-Cow",
    description:
      "On all fours, alternate between gently rounding the spine and lifting the chest and tailbone. Move slowly with the breath — this is a warm-up for the spine, not a stretch to force.",
  },
  {
    key: "wgs",
    name: "World's Greatest Stretch",
    description:
      "Deep lunge, drop the back knee, place the inside hand on the floor, and rotate the top arm to the ceiling, following it with your eyes. Slow, one controlled rep per breath.",
  },
  {
    key: "deep-squat",
    name: "Deep Squat Hold",
    description:
      "Sink into a full squat, using the elbows to gently pry the knees out while keeping the heels down. Hold and breathe into the belly for time rather than reps.",
  },
  {
    key: "t-spine",
    name: "Thoracic Rotation",
    description:
      "Side-lying with knees stacked. Sweep the top arm up and open it to the ceiling, letting the upper spine rotate while the knees stay together. Follow the hand with your eyes.",
  },
];
