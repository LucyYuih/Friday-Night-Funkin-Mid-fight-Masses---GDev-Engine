
gdjs.evtsExt__FNF__FNF_Character_Animator = gdjs.evtsExt__FNF__FNF_Character_Animator || {};

/**
 * Behavior generated from 
 */
gdjs.evtsExt__FNF__FNF_Character_Animator.FNF_Character_Animator = class FNF_Character_Animator extends gdjs.RuntimeBehavior {
  constructor(instanceContainer, behaviorData, owner) {
    super(instanceContainer, behaviorData, owner);
    this._runtimeScene = instanceContainer;

    this._onceTriggers = new gdjs.OnceTriggers();
    this._behaviorData = {};
    this._sharedData = gdjs.evtsExt__FNF__FNF_Character_Animator.FNF_Character_Animator.getSharedData(
      instanceContainer,
      behaviorData.name
    );
    
  }

  // Hot-reload:
  applyBehaviorOverriding(behaviorOverriding) {
    

    return true;
  }

  // Network sync:
  getNetworkSyncData(syncOptions) {
    return {
      ...super.getNetworkSyncData(syncOptions),
      props: {
        
      }
    };
  }
  updateFromNetworkSyncData(networkSyncData, options) {
    super.updateFromNetworkSyncData(networkSyncData, options);
    
  }

  // Properties:
  
}

/**
 * Shared data generated from 
 */
gdjs.evtsExt__FNF__FNF_Character_Animator.FNF_Character_Animator.SharedData = class FNF_Character_AnimatorSharedData {
  constructor(sharedData) {
    
  }
  
  // Shared properties:
  
}

gdjs.evtsExt__FNF__FNF_Character_Animator.FNF_Character_Animator.getSharedData = function(instanceContainer, behaviorName) {
  if (!instanceContainer._FNF_FNF_Character_AnimatorSharedData) {
    const initialData = instanceContainer.getInitialSharedDataForBehavior(
      behaviorName
    );
    instanceContainer._FNF_FNF_Character_AnimatorSharedData = new gdjs.evtsExt__FNF__FNF_Character_Animator.FNF_Character_Animator.SharedData(
      initialData
    );
  }
  return instanceContainer._FNF_FNF_Character_AnimatorSharedData;
}

// Methods:
gdjs.evtsExt__FNF__FNF_Character_Animator.FNF_Character_Animator.prototype.LoadCharacterContext = {};
gdjs.evtsExt__FNF__FNF_Character_Animator.FNF_Character_Animator.prototype.LoadCharacterContext.idToCallbackMap = new Map();
gdjs.evtsExt__FNF__FNF_Character_Animator.FNF_Character_Animator.prototype.LoadCharacterContext.GDObjectObjects1= [];


gdjs.evtsExt__FNF__FNF_Character_Animator.FNF_Character_Animator.prototype.LoadCharacterContext.userFunc0x1dae578 = function GDJSInlineCode(runtimeScene, eventsFunctionContext) {
"use strict";
const globalVars = runtimeScene.getGame().getVariables();
const optOptions = globalVars.get("OptOptions");
const obj = eventsFunctionContext.getObjects("Object")[0];

if (!obj) return;

if (optOptions.getChild(4).getAsString() === "UltraLowQuality") {
    obj.deleteFromScene();
    return;
}

let frameLimit = Infinity;
if (optOptions.getChild(17).getAsString() === "OneFrame") frameLimit = 1;
else if (optOptions.getChild(16).getAsString() === "TwoFrames") frameLimit = 2;

const modName = eventsFunctionContext.getArgument("ModName");
const charName = eventsFunctionContext.getArgument("CharName");
const resources = runtimeScene.getGame().getGameData().resources.resources;
const basePath = `mods/${modName}/characters/${charName}/`.toLowerCase();

let fileMap = {}, jsonRes = "", jsonPath = "";
for (let i = 0, len = resources.length; i < len; i++) {
    const res = resources[i];
    const resName = res.name.toLowerCase().replace(/\\/g, "/");
    if (resName.includes(basePath)) {
        if (resName.endsWith(".json")) {
            jsonRes = res.name;
            jsonPath = res.file || res.name;
        } else if (resName.endsWith(".png")) {
            fileMap[resName.split("/").pop()] = res.file || res.name;
        }
    }
}

const processData = (data) => {
    if (!data || !data.animations) return;
    
    let richAnim = {};
    
    // 🕵️ AUTO-DETECT: Descobre sozinho quem é o personagem
    let charSide = "";
    if (obj.getVariables().has("Side")) {
        charSide = obj.getVariables().get("Side").getAsString().toUpperCase().trim();
    }
    
    if (charSide === "") {
        const lowerName = charName.toLowerCase();
        if (lowerName.includes("gf") || lowerName.includes("girlfriend")) charSide = "GF";
        else if (lowerName.includes("bf") || lowerName.includes("boyfriend")) charSide = "BF";
        else charSide = "DAD";
    }

    let stageX = 0, stageY = 0;
    if (charSide === "BF") {
        stageX = globalVars.get("Stage_BF_X").getAsNumber();
        stageY = globalVars.get("Stage_BF_Y").getAsNumber();
    } else if (charSide === "DAD" || charSide === "OPPONENT") {
        stageX = globalVars.get("Stage_Dad_X").getAsNumber();
        stageY = globalVars.get("Stage_Dad_Y").getAsNumber();
    } else if (charSide === "GF") {
        stageX = globalVars.get("Stage_GF_X").getAsNumber();
        stageY = globalVars.get("Stage_GF_Y").getAsNumber();
    }

    obj._anchorX = stageX;
    obj._anchorY = stageY;

    let jsonFlipX = data.flip_x === true;
    if (charSide === "BF") jsonFlipX = !jsonFlipX;
    obj._charFlipX = jsonFlipX;
    
    obj._charScale = data.scale !== undefined ? parseFloat(data.scale) : 1.0;
    let pos = data.position || [0, 0];
    obj._charPosX = parseFloat(pos[0]) || 0;
    obj._charPosY = parseFloat(pos[1]) || 0;

    data.animations.forEach(anim => {
        let key = anim.anim.toLowerCase().replace("sing", "");
        let gX = anim.offsets ? anim.offsets[0] : 0;
        let gY = anim.offsets ? anim.offsets[1] : 0;
        let framesArr = anim.frames || [];
        
        if (framesArr.length > frameLimit) framesArr = framesArr.slice(0, frameLimit);
        
        richAnim[key] = framesArr.map(fr => {
            let p = fileMap[fr.file.toLowerCase()] || "";
            if (p !== "") PIXI.Texture.from(p); // Mantém o cache que fizemos antes!
            return {
                path: p,
                tX: fr.frameX || 0,
                tY: fr.frameY || 0,
                gX: gX, gY: gY
            };
        });
    });

    // 🔪 O FATIADOR (Corrige o erro do conversor Python)
    if (richAnim["danceleft"] && richAnim["danceleft"].length > 15) {
        if (!richAnim["danceright"] || richAnim["danceright"].length === 0) {
            // Separa exatamente ao meio (15 frames pra cada lado)
            richAnim["danceright"] = richAnim["danceleft"].slice(15, 30);
            richAnim["danceleft"] = richAnim["danceleft"].slice(0, 15);
        }
    }

    obj.modAnimData = richAnim;
    
    if (richAnim["danceleft"] && richAnim["danceleft"].length > 0) {
        obj._hasDanceIdle = true;
        obj._modCurrentAnim = "danceleft";
    } else {
        obj._hasDanceIdle = false;
        obj._modCurrentAnim = "idle";
    }

    obj._modFrameIndex = obj._frameTimer = obj._holdTimer = obj._beatTimer = obj._beatsPassed = 0;
    obj._idleLock = 0;
    obj.pauseAnimation();
};

if (!jsonRes) return;

runtimeScene.getGame().getJsonManager().loadJson(jsonRes, (data) => {
    if (data) return processData(data);
    try {
        let xhr = new XMLHttpRequest();
        xhr.overrideMimeType("application/json");
        xhr.open('GET', jsonPath, true);
        xhr.onload = () => { if (xhr.status === 200 || xhr.status === 0) processData(JSON.parse(xhr.responseText)); };
        xhr.send();
    } catch(e) {}
});
};
gdjs.evtsExt__FNF__FNF_Character_Animator.FNF_Character_Animator.prototype.LoadCharacterContext.eventsList0 = function(runtimeScene, eventsFunctionContext) {

{


gdjs.evtsExt__FNF__FNF_Character_Animator.FNF_Character_Animator.prototype.LoadCharacterContext.userFunc0x1dae578(runtimeScene, eventsFunctionContext);

}


};

gdjs.evtsExt__FNF__FNF_Character_Animator.FNF_Character_Animator.prototype.LoadCharacter = function(ModName, CharName, parentEventsFunctionContext) {

var that = this;
var runtimeScene = this._runtimeScene;
let scopeInstanceContainer = null;
var thisObjectList = [this.owner];
var Object = Hashtable.newFrom({Object: thisObjectList});
var Behavior = this.name;
var eventsFunctionContext = {
  _objectsMap: {
"Object": Object
},
  _objectArraysMap: {
"Object": thisObjectList
},
  _behaviorNamesMap: {
"Behavior": Behavior
},
  globalVariablesForExtension: runtimeScene.getGame().getVariablesForExtension("FNF"),
  sceneVariablesForExtension: runtimeScene.getScene().getVariablesForExtension("FNF"),
  localVariables: [],
  getObjects: function(objectName) {
    return eventsFunctionContext._objectArraysMap[objectName] || [];
  },
  getObjectsLists: function(objectName) {
    return eventsFunctionContext._objectsMap[objectName] || null;
  },
  getBehaviorName: function(behaviorName) {
    return eventsFunctionContext._behaviorNamesMap[behaviorName] || behaviorName;
  },
  createObject: function(objectName) {
    const objectsList = eventsFunctionContext._objectsMap[objectName];
    if (objectsList) {
      const object = parentEventsFunctionContext && !(scopeInstanceContainer && scopeInstanceContainer.isObjectRegistered(objectName)) ?
        parentEventsFunctionContext.createObject(objectsList.firstKey()) :
        runtimeScene.createObject(objectsList.firstKey());
      if (object) {
        objectsList.get(objectsList.firstKey()).push(object);
        eventsFunctionContext._objectArraysMap[objectName].push(object);
      }
      return object;
    }
    return null;
  },
  getInstancesCountOnScene: function(objectName) {
    const objectsList = eventsFunctionContext._objectsMap[objectName];
    let count = 0;
    if (objectsList) {
      for(const objectName in objectsList.items)
        count += parentEventsFunctionContext && !(scopeInstanceContainer && scopeInstanceContainer.isObjectRegistered(objectName)) ?
parentEventsFunctionContext.getInstancesCountOnScene(objectName) :
        runtimeScene.getInstancesCountOnScene(objectName);
    }
    return count;
  },
  getLayer: function(layerName) {
    return runtimeScene.getLayer(layerName);
  },
  getArgument: function(argName) {
if (argName === "ModName") return ModName;
if (argName === "CharName") return CharName;
    return "";
  },
  getOnceTriggers: function() { return that._onceTriggers; }
};

gdjs.evtsExt__FNF__FNF_Character_Animator.FNF_Character_Animator.prototype.LoadCharacterContext.GDObjectObjects1.length = 0;

gdjs.evtsExt__FNF__FNF_Character_Animator.FNF_Character_Animator.prototype.LoadCharacterContext.eventsList0(runtimeScene, eventsFunctionContext);
gdjs.evtsExt__FNF__FNF_Character_Animator.FNF_Character_Animator.prototype.LoadCharacterContext.GDObjectObjects1.length = 0;


return;
}
gdjs.evtsExt__FNF__FNF_Character_Animator.FNF_Character_Animator.prototype.PlayAnimationContext = {};
gdjs.evtsExt__FNF__FNF_Character_Animator.FNF_Character_Animator.prototype.PlayAnimationContext.idToCallbackMap = new Map();
gdjs.evtsExt__FNF__FNF_Character_Animator.FNF_Character_Animator.prototype.PlayAnimationContext.GDObjectObjects1= [];


gdjs.evtsExt__FNF__FNF_Character_Animator.FNF_Character_Animator.prototype.PlayAnimationContext.userFunc0x1dae578 = function GDJSInlineCode(runtimeScene, eventsFunctionContext) {
"use strict";
const obj = eventsFunctionContext.getObjects("Object")[0];
if (!obj.modAnimData) return;

let animName = eventsFunctionContext.getArgument("AnimName").toLowerCase().replace("sing", "");

// Redirecionamento Automático: Se pedir "idle" para a GF, toca a dança correta
if (animName === "idle" && obj._hasDanceIdle) {
    animName = (obj._beatsPassed % 2 === 0) ? "danceleft" : "danceright";
}

if (obj.modAnimData[animName]) {
    if (obj._modCurrentAnim !== animName) {
        obj._modCurrentAnim = animName;
        obj._modFrameIndex = 0;
        obj._frameTimer = 0;
    } else {
        // Reinicia a animação se não for a dança base
        if (animName !== "idle" && animName !== "danceleft" && animName !== "danceright" && obj._modFrameIndex > 0) {
            obj._modFrameIndex = 0;
            obj._frameTimer = 0;
        }
    }
    
    obj._holdTimer = 0; 
}
};
gdjs.evtsExt__FNF__FNF_Character_Animator.FNF_Character_Animator.prototype.PlayAnimationContext.eventsList0 = function(runtimeScene, eventsFunctionContext) {

{


gdjs.evtsExt__FNF__FNF_Character_Animator.FNF_Character_Animator.prototype.PlayAnimationContext.userFunc0x1dae578(runtimeScene, eventsFunctionContext);

}


};

gdjs.evtsExt__FNF__FNF_Character_Animator.FNF_Character_Animator.prototype.PlayAnimation = function(AnimName, parentEventsFunctionContext) {

var that = this;
var runtimeScene = this._runtimeScene;
let scopeInstanceContainer = null;
var thisObjectList = [this.owner];
var Object = Hashtable.newFrom({Object: thisObjectList});
var Behavior = this.name;
var eventsFunctionContext = {
  _objectsMap: {
"Object": Object
},
  _objectArraysMap: {
"Object": thisObjectList
},
  _behaviorNamesMap: {
"Behavior": Behavior
},
  globalVariablesForExtension: runtimeScene.getGame().getVariablesForExtension("FNF"),
  sceneVariablesForExtension: runtimeScene.getScene().getVariablesForExtension("FNF"),
  localVariables: [],
  getObjects: function(objectName) {
    return eventsFunctionContext._objectArraysMap[objectName] || [];
  },
  getObjectsLists: function(objectName) {
    return eventsFunctionContext._objectsMap[objectName] || null;
  },
  getBehaviorName: function(behaviorName) {
    return eventsFunctionContext._behaviorNamesMap[behaviorName] || behaviorName;
  },
  createObject: function(objectName) {
    const objectsList = eventsFunctionContext._objectsMap[objectName];
    if (objectsList) {
      const object = parentEventsFunctionContext && !(scopeInstanceContainer && scopeInstanceContainer.isObjectRegistered(objectName)) ?
        parentEventsFunctionContext.createObject(objectsList.firstKey()) :
        runtimeScene.createObject(objectsList.firstKey());
      if (object) {
        objectsList.get(objectsList.firstKey()).push(object);
        eventsFunctionContext._objectArraysMap[objectName].push(object);
      }
      return object;
    }
    return null;
  },
  getInstancesCountOnScene: function(objectName) {
    const objectsList = eventsFunctionContext._objectsMap[objectName];
    let count = 0;
    if (objectsList) {
      for(const objectName in objectsList.items)
        count += parentEventsFunctionContext && !(scopeInstanceContainer && scopeInstanceContainer.isObjectRegistered(objectName)) ?
parentEventsFunctionContext.getInstancesCountOnScene(objectName) :
        runtimeScene.getInstancesCountOnScene(objectName);
    }
    return count;
  },
  getLayer: function(layerName) {
    return runtimeScene.getLayer(layerName);
  },
  getArgument: function(argName) {
if (argName === "AnimName") return AnimName;
    return "";
  },
  getOnceTriggers: function() { return that._onceTriggers; }
};

gdjs.evtsExt__FNF__FNF_Character_Animator.FNF_Character_Animator.prototype.PlayAnimationContext.GDObjectObjects1.length = 0;

gdjs.evtsExt__FNF__FNF_Character_Animator.FNF_Character_Animator.prototype.PlayAnimationContext.eventsList0(runtimeScene, eventsFunctionContext);
gdjs.evtsExt__FNF__FNF_Character_Animator.FNF_Character_Animator.prototype.PlayAnimationContext.GDObjectObjects1.length = 0;


return;
}
gdjs.evtsExt__FNF__FNF_Character_Animator.FNF_Character_Animator.prototype.doStepPreEventsContext = {};
gdjs.evtsExt__FNF__FNF_Character_Animator.FNF_Character_Animator.prototype.doStepPreEventsContext.idToCallbackMap = new Map();
gdjs.evtsExt__FNF__FNF_Character_Animator.FNF_Character_Animator.prototype.doStepPreEventsContext.GDObjectObjects1= [];


gdjs.evtsExt__FNF__FNF_Character_Animator.FNF_Character_Animator.prototype.doStepPreEventsContext.userFunc0x202c470 = function GDJSInlineCode(runtimeScene, eventsFunctionContext) {
"use strict";
const obj = eventsFunctionContext.getObjects("Object")[0];
if (!obj.modAnimData || obj._anchorX === undefined) return;

const dt = runtimeScene.getTimeManager().getElapsedTime(); 

const vars = runtimeScene.getGame().getVariables();
const bpm = vars.has("bpm") ? vars.get("bpm").getAsNumber() || 100 : 100;
const crochet = (60 / bpm) * 1000;

let curAnim = obj._modCurrentAnim;
const isDanceIdle = obj._hasDanceIdle === true;

if (curAnim !== "idle" && curAnim !== "danceleft" && curAnim !== "danceright") {
    obj._holdTimer += dt;
    if (obj._holdTimer >= crochet) {
        curAnim = obj._modCurrentAnim = isDanceIdle ? (obj._beatsPassed % 2 === 0 ? "danceleft" : "danceright") : "idle";
        obj._holdTimer = 0;
        obj._modFrameIndex = 0;
        obj._frameTimer = 0;
        obj._idleLock = crochet * 0.5; 
    }
}

if (obj._idleLock > 0) obj._idleLock -= dt;

obj._beatTimer += dt;
if (obj._beatTimer >= crochet) {
    obj._beatTimer %= crochet;
    obj._beatsPassed++;
    
    if (!obj._idleLock || obj._idleLock <= 0) {
        if (isDanceIdle) {
            if (curAnim === "danceleft" || curAnim === "danceright" || curAnim === "idle") {
                curAnim = obj._modCurrentAnim = (obj._beatsPassed % 2 === 0) ? "danceleft" : "danceright";
                obj._modFrameIndex = 0;
                obj._frameTimer = 0;
            }
        } else {
            if (curAnim === "idle" && obj._beatsPassed % 2 === 0) {
                obj._modFrameIndex = 0;
                obj._frameTimer = 0;
            }
        }
    }
}

const animArray = obj.modAnimData[curAnim];
if (!animArray || animArray.length === 0) return;

const msPerFrame = 1000 / 24;
const maxFrames = animArray.length;

if (obj._modFrameIndex < maxFrames - 1) {
    obj._frameTimer += dt;
    if (obj._frameTimer >= msPerFrame) {
        obj._modFrameIndex += Math.floor(obj._frameTimer / msPerFrame);
        obj._frameTimer %= msPerFrame;
        if (obj._modFrameIndex >= maxFrames) obj._modFrameIndex = maxFrames - 1;
    }
}

const currentFrame = animArray[Math.floor(obj._modFrameIndex)];
if (!currentFrame || !currentFrame.path) return;

const pixiTexture = PIXI.Texture.from(currentFrame.path);
if (pixiTexture && pixiTexture.valid) {
    const ro = obj.getRendererObject();
    if (ro) {
        const charScale = obj._charScale !== undefined ? obj._charScale : 1.0;
        const charPosX = obj._charPosX || 0;
        const charPosY = obj._charPosY || 0;
        const isFlipped = obj._charFlipX === true;

        if (ro.texture !== undefined) ro.texture = pixiTexture;
        else if (ro.sprite) ro.sprite.texture = pixiTexture;

        if (ro.scale) {
            ro.scale.x = isFlipped ? -charScale : charScale;
            ro.scale.y = charScale;
        }

        const tW = pixiTexture.width * charScale;
        const tH = pixiTexture.height * charScale;
        
        if (obj.getWidth() !== tW) obj.setWidth(tW);
        if (obj.getHeight() !== tH) obj.setHeight(tH);
        
        let fX = obj._anchorX + charPosX - (currentFrame.gX * charScale) - (currentFrame.tX * charScale);
        let fY = obj._anchorY + charPosY - (currentFrame.gY * charScale) - (currentFrame.tY * charScale);
        
        if (isFlipped) fX += tW;
        
        if (obj.getX() !== fX) obj.setX(fX);
        if (obj.getY() !== fY) obj.setY(fY);
    }
}
};
gdjs.evtsExt__FNF__FNF_Character_Animator.FNF_Character_Animator.prototype.doStepPreEventsContext.eventsList0 = function(runtimeScene, eventsFunctionContext) {

{


gdjs.evtsExt__FNF__FNF_Character_Animator.FNF_Character_Animator.prototype.doStepPreEventsContext.userFunc0x202c470(runtimeScene, eventsFunctionContext);

}


};

gdjs.evtsExt__FNF__FNF_Character_Animator.FNF_Character_Animator.prototype.doStepPreEvents = function(parentEventsFunctionContext) {
this._onceTriggers.startNewFrame();
var that = this;
var runtimeScene = this._runtimeScene;
let scopeInstanceContainer = null;
var thisObjectList = [this.owner];
var Object = Hashtable.newFrom({Object: thisObjectList});
var Behavior = this.name;
var eventsFunctionContext = {
  _objectsMap: {
"Object": Object
},
  _objectArraysMap: {
"Object": thisObjectList
},
  _behaviorNamesMap: {
"Behavior": Behavior
},
  globalVariablesForExtension: runtimeScene.getGame().getVariablesForExtension("FNF"),
  sceneVariablesForExtension: runtimeScene.getScene().getVariablesForExtension("FNF"),
  localVariables: [],
  getObjects: function(objectName) {
    return eventsFunctionContext._objectArraysMap[objectName] || [];
  },
  getObjectsLists: function(objectName) {
    return eventsFunctionContext._objectsMap[objectName] || null;
  },
  getBehaviorName: function(behaviorName) {
    return eventsFunctionContext._behaviorNamesMap[behaviorName] || behaviorName;
  },
  createObject: function(objectName) {
    const objectsList = eventsFunctionContext._objectsMap[objectName];
    if (objectsList) {
      const object = parentEventsFunctionContext && !(scopeInstanceContainer && scopeInstanceContainer.isObjectRegistered(objectName)) ?
        parentEventsFunctionContext.createObject(objectsList.firstKey()) :
        runtimeScene.createObject(objectsList.firstKey());
      if (object) {
        objectsList.get(objectsList.firstKey()).push(object);
        eventsFunctionContext._objectArraysMap[objectName].push(object);
      }
      return object;
    }
    return null;
  },
  getInstancesCountOnScene: function(objectName) {
    const objectsList = eventsFunctionContext._objectsMap[objectName];
    let count = 0;
    if (objectsList) {
      for(const objectName in objectsList.items)
        count += parentEventsFunctionContext && !(scopeInstanceContainer && scopeInstanceContainer.isObjectRegistered(objectName)) ?
parentEventsFunctionContext.getInstancesCountOnScene(objectName) :
        runtimeScene.getInstancesCountOnScene(objectName);
    }
    return count;
  },
  getLayer: function(layerName) {
    return runtimeScene.getLayer(layerName);
  },
  getArgument: function(argName) {
    return "";
  },
  getOnceTriggers: function() { return that._onceTriggers; }
};

gdjs.evtsExt__FNF__FNF_Character_Animator.FNF_Character_Animator.prototype.doStepPreEventsContext.GDObjectObjects1.length = 0;

gdjs.evtsExt__FNF__FNF_Character_Animator.FNF_Character_Animator.prototype.doStepPreEventsContext.eventsList0(runtimeScene, eventsFunctionContext);
gdjs.evtsExt__FNF__FNF_Character_Animator.FNF_Character_Animator.prototype.doStepPreEventsContext.GDObjectObjects1.length = 0;


return;
}


gdjs.registerBehavior("FNF::FNF_Character_Animator", gdjs.evtsExt__FNF__FNF_Character_Animator.FNF_Character_Animator);
