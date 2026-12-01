import { world, system } from "@minecraft/server";

// ระบบ 1: โจมตีระยะประชิดด้วย "ดาบของเทพดี้"
world.afterEvents.entityHitEntity.subscribe((event) => {
    const attacker = event.damagingEntity;
    const target = event.hitEntity;

    if (attacker.typeId === "minecraft:player") {
        const inv = attacker.getComponent("minecraft:inventory")?.container;
        const item = inv?.getItem(attacker.selectedSlotIndex);

        if (item && item.typeId === "minecraft:netherite_sword" && item.nameTag === "ดาบของเทพดี้") {
            const loc = target.location;
            target.dimension.spawnEntity("minecraft:lightning_bolt", loc);
            target.dimension.createExplosion(loc, 2.0, { breaksBlocks: false, causesFire: false });
            attacker.onScreenDisplay.setActionBar("§e⚡ อัสนีบาตแห่งเทพดี้ทำงาน! ⚡");
        }
    }
});

// ระบบ 2: ยิงธนู "ธนูสไนเปอร์ดี้" และปา "ลูกแก้วอันดูซามารีเทพดี้"
world.afterEvents.projectileHitEntity.subscribe((event) => {
    const shooter = event.source;
    const target = event.getEntityHit()?.entity;
    if (!shooter || !target || shooter.typeId !== "minecraft:player") return;

    const inv = shooter.getComponent("minecraft:inventory")?.container;
    const item = inv?.getItem(shooter.selectedSlotIndex);

    if (item && item.nameTag === "ธนูสไนเปอร์ดี้") {
        target.applyKnockback(0, 0, 0, 2.5); // ดีดศัตรูลอยขึ้นฟ้า
        target.dimension.spawnEntity("minecraft:lightning_bolt", target.location);
        shooter.onScreenDisplay.setActionBar("§b🎯 เฮดช็อตโดยเทพดี้!");
    }
});

world.afterEvents.projectileHitBlock.subscribe((event) => {
    const shooter = event.source;
    const blockLoc = event.getBlockHit()?.block.location;
    if (!shooter || !blockLoc || shooter.typeId !== "minecraft:player") return;

    // เช็คว่าปา Snowball หรือไม่ (ใช้แทนลูกแก้วอันดูซามารีเทพดี้)
    if (event.projectile.typeId === "minecraft:snowball") {
        const dim = shooter.dimension;
        dim.spawnEntity("minecraft:lightning_bolt", blockLoc);
        dim.createExplosion(blockLoc, 4.0, { breaksBlocks: false, causesFire: true });
        world.sendMessage(`§c[ประกาศ] §f${shooter.name} §6ได้ปลดปล่อยพลัง §lอันดูซามารีเทพดี้!!`);
    }
});

// ระบบ 3: ซอมบี้เกิดใหม่ สุ่มเป็นบอส "อันดูซามารีเทพดี้ (ร่างมาร)"
world.afterEvents.entitySpawn.subscribe((event) => {
    const entity = event.entity;
    if (entity.typeId === "minecraft:zombie") {
        // ซอมบี้ทั่วไปวิ่งเร็วขึ้นนิดหน่อยไม่ให้จำเจ
        entity.addEffect("speed", 999999, { amplifier: 0, showParticles: false });

        // โอกาส 20% เกิดเป็นบอสเทพดี้ร่างมาร
        if (Math.random() < 0.2) {
            entity.nameTag = "§c§lอันดูซามารีเทพดี้ (ร่างมาร)";
            entity.addEffect("speed", 999999, { amplifier: 2, showParticles: true });
            entity.addEffect("strength", 999999, { amplifier: 2, showParticles: true });
            entity.addEffect("resistance", 999999, { amplifier: 1, showParticles: false });
            
            entity.runCommand("replaceitem entity @s slot.armor.head 0 diamond_helmet");
            entity.runCommand("replaceitem entity @s slot.armor.chest 0 diamond_chestplate");
            entity.runCommand("replaceitem entity @s slot.weapon.mainhand 0 golden_sword");
        }
    }
});
