import { world, system } from "@minecraft/server";

// แจกชุดไอเทมและบัฟเริ่มต้นเมื่อผู้เล่นเกิดในโหมด Survival (เฉพาะครั้งแรกที่เกิดในโลก)
world.afterEvents.playerSpawn.subscribe(({ player, initialSpawn }) => {
  if (!initialSpawn) return;

  const inv = player.getComponent("minecraft:inventory")?.container;
  if (!inv) return;

  // เคลียร์ช่องแรก ๆ แล้วแจกอาวุธเทพ + ปืน (Crossbow) + กระสุน/สโนว์บอล
  const sword = inv.getItem(0) ? null : undefined;
  player.runCommand("clear @s");
  player.runCommand('give @s netherite_sword 1 0 {"minecraft:item_lock":{"mode":"lock_in_slot"}}');
  player.runCommand('give @s crossbow 1 0 {"minecraft:item_lock":{"mode":"lock_in_slot"}}');
  player.runCommand("give @s arrow 64");
  player.runCommand("give @s snowball 32");
  player.runCommand("give @s shield 1");
  player.runCommand("give @s enchanted_golden_apple 16");

  // บัฟโกง ๆ สายเอาชีวิตรอด (Survival)
  player.runCommand("effect @s resistance 999999 4 true");
  player.runCommand("effect @s regeneration 999999 4 true");
  player.runCommand("effect @s speed 999999 2 true");
  player.runCommand("effect @s night_vision 999999 1 true");
  player.runCommand("effect @s strength 999999 3 true");
  player.runCommand("effect @s jump_boost 999999 1 true");

  player.onScreenDisplay.setActionBar("§e⚡ โหมด Survival เทพดี้พร้อมลุย! ดาบสายฟ้า + ปืนมาแล้ว ⚡");
});

// โจมตีระยะประชิดด้วยดาบเนเธอไรต์ -> ผ่าสายฟ้า + ระเบิดแบบไม่ทำลายบล็อก
world.afterEvents.entityHitEntity.subscribe(({ damagingEntity: attacker, hitEntity: target }) => {
  if (!attacker || !target || attacker.typeId !== "minecraft:player") return;

  const inv = attacker.getComponent("minecraft:inventory")?.container;
  const item = inv?.getItem(attacker.selectedSlotIndex);
  if (!item || item.typeId !== "minecraft:netherite_sword") return;

  const loc = target.location;
  target.dimension.spawnEntity("minecraft:lightning_bolt", loc);
  target.dimension.createExplosion(loc, 2.5, { breaksBlocks: false, causesFire: false });
  attacker.onScreenDisplay.setActionBar("§b⚡ อัสนีบาตเทพดี้ทำงาน! ⚡");
});

// ยิงด้วยปืน (Crossbow) หรือขว้างสโนว์บอลโดนเป้า -> ผ่าสายฟ้า + ระเบิดใส่เป้าหมาย
world.afterEvents.projectileHitEntity.subscribe((event) => {
  const shooter = event.source;
  const target = event.getEntityHit()?.entity;
  if (!shooter || !target || shooter.typeId !== "minecraft:player") return;

  const projectileId = event.projectile?.typeId ?? "";
  if (projectileId === "minecraft:arrow" || projectileId === "minecraft:snowball") {
    const loc = target.location;
    target.dimension.spawnEntity("minecraft:lightning_bolt", loc);
    target.dimension.createExplosion(loc, 2.0, { breaksBlocks: false, causesFire: false });
    shooter.onScreenDisplay.setActionBar("§d🔫 กระสุนเทพดี้เข้าเป้า! 💥");
  }
});
