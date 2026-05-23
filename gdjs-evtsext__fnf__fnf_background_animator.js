
gdjs.evtsExt__FNF__FNF_Background_Animator = gdjs.evtsExt__FNF__FNF_Background_Animator || {};

/**
 * Behavior generated from 
 */
gdjs.evtsExt__FNF__FNF_Background_Animator.FNF_Background_Animator = class FNF_Background_Animator extends gdjs.RuntimeBehavior {
  constructor(instanceContainer, behaviorData, owner) {
    super(instanceContainer, behaviorData, owner);
    this._runtimeScene = instanceContainer;

    this._onceTriggers = new gdjs.OnceTriggers();
    this._behaviorData = {};
    this._sharedData = gdjs.evtsExt__FNF__FNF_Background_Animator.FNF_Background_Animator.getSharedData(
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
gdjs.evtsExt__FNF__FNF_Background_Animator.FNF_Background_Animator.SharedData = class FNF_Background_AnimatorSharedData {
  constructor(sharedData) {
    
  }
  
  // Shared properties:
  
}

gdjs.evtsExt__FNF__FNF_Background_Animator.FNF_Background_Animator.getSharedData = function(instanceContainer, behaviorName) {
  if (!instanceContainer._FNF_FNF_Background_AnimatorSharedData) {
    const initialData = instanceContainer.getInitialSharedDataForBehavior(
      behaviorName
    );
    instanceContainer._FNF_FNF_Background_AnimatorSharedData = new gdjs.evtsExt__FNF__FNF_Background_Animator.FNF_Background_Animator.SharedData(
      initialData
    );
  }
  return instanceContainer._FNF_FNF_Background_AnimatorSharedData;
}

// Methods:
gdjs.evtsExt__FNF__FNF_Background_Animator.FNF_Background_Animator.prototype.LoadStageContext = {};
gdjs.evtsExt__FNF__FNF_Background_Animator.FNF_Background_Animator.prototype.LoadStageContext.idToCallbackMap = new Map();
gdjs.evtsExt__FNF__FNF_Background_Animator.FNF_Background_Animator.prototype.LoadStageContext.GDObjectObjects1= [];


gdjs.evtsExt__FNF__FNF_Background_Animator.FNF_Background_Animator.prototype.LoadStageContext.userFunc0xea7d60 = function GDJSInlineCode(runtimeScene, eventsFunctionContext) {
"use strict";
const objList = eventsFunctionContext.getObjects("Object");
if (objList.length === 0) return;

const baseObjectName = objList[0].getName();
const stageName = eventsFunctionContext.getArgument("StageName").toLowerCase().trim();
const rawModName = eventsFunctionContext.getArgument("ModName");
const modName = rawModName ? rawModName.toLowerCase().trim() : "";

const globalVars = runtimeScene.getGame().getVariables();
const optOptions = globalVars.get("OptOptions");

const isUltraLow = optOptions.getChild(4).getAsString() === "UltraLowQuality";
let frameLimit = Infinity;
if (optOptions.getChild(17).getAsString() === "OneFrame") frameLimit = 1;
else if (optOptions.getChild(16).getAsString() === "TwoFrames") frameLimit = 2;

const resources = runtimeScene.getGame().getGameData().resources.resources;
let jsonRes = "", jsonPath = "";
let resourceMap = {}; 

for (let i = 0; i < resources.length; i++) {
    const res = resources[i];
    if (!res.name) continue;
    
    const resNameLower = res.name.toLowerCase().replace(/\\/g, "/");
    const cleanPath = (res.file || res.name).replace(/\\/g, "/");
    resourceMap[resNameLower] = cleanPath; 
    
    if (res.kind === "json" && resNameLower.includes(`stages/${stageName}.json`)) {
        jsonRes = res.name;
        jsonPath = cleanPath;
    }
}

if (!jsonRes) return;

const buildStage = (stageData) => {
    if (!stageData) return;

    // 🔥 O ELO PERDIDO DA CÂMERA: Puxa o zoom do JSON e salva na global
    const stageZoom = stageData.zoom !== undefined ? parseFloat(stageData.zoom) : 1.0;
    globalVars.get("Stage_Zoom").setNumber(stageZoom);
    
    if (stageData.positions) {
        if (stageData.positions.boyfriend) {
            globalVars.get("Stage_BF_X").setNumber(stageData.positions.boyfriend[0]);
            globalVars.get("Stage_BF_Y").setNumber(stageData.positions.boyfriend[1]);
        }
        if (stageData.positions.opponent) {
            globalVars.get("Stage_Dad_X").setNumber(stageData.positions.opponent[0]);
            globalVars.get("Stage_Dad_Y").setNumber(stageData.positions.opponent[1]);
        }
        if (stageData.positions.girlfriend) {
            globalVars.get("Stage_GF_X").setNumber(stageData.positions.girlfriend[0]);
            globalVars.get("Stage_GF_Y").setNumber(stageData.positions.girlfriend[1]);
        }
    }
    
    if (isUltraLow || !stageData.sprites) return;
    
    let zOrder = 10; 
    
    stageData.sprites.forEach(spr => {
        let newStageObj = runtimeScene.createObject(baseObjectName);
        if(!newStageObj) return;
        
        newStageObj.pauseAnimation();
        
        newStageObj._stageBaseX = spr.x !== undefined ? parseFloat(spr.x) : 0;
        newStageObj._stageBaseY = spr.y !== undefined ? parseFloat(spr.y) : 0;
        newStageObj._stageScaleX = spr.scaleX !== undefined ? parseFloat(spr.scaleX) : 1;
        newStageObj._stageScaleY = spr.scaleY !== undefined ? parseFloat(spr.scaleY) : 1;
        
        newStageObj.hide(false);
        newStageObj.setOpacity(255);
        newStageObj.setZOrder(zOrder);
        zOrder++;
        
        newStageObj.getVariables().get("ParallaxX").setNumber(spr.scrollX);
        newStageObj.getVariables().get("ParallaxY").setNumber(spr.scrollY);
        
        if (spr.animated && spr.frames && spr.frames.length > 0) {
            newStageObj._isAnim = true;
            let framesArr = spr.frames;
            if (framesArr.length > frameLimit) framesArr = framesArr.slice(0, frameLimit);
            
            framesArr.forEach(fr => {
                let expectedLower = `mods/${modName}/images/${fr.image}`.toLowerCase();
                fr.exactImage = resourceMap[expectedLower] || expectedLower;
            });
            
            newStageObj._frames = framesArr;
            newStageObj._frameIdx = 0;
            newStageObj._timer = 0;
        } else {
            newStageObj._isAnim = false;
            let expectedLower = `mods/${modName}/images/stages/${spr.image}.png`.toLowerCase();
            newStageObj._exactImage = resourceMap[expectedLower] || expectedLower;
        }
    });

    globalVars.get("CurrentLoadedStage").setString(stageName);
};

runtimeScene.getGame().getJsonManager().loadJson(jsonRes, (data) => {
    if (data) return buildStage(data);
    try {
        let xhr = new XMLHttpRequest();
        xhr.overrideMimeType("application/json");
        xhr.open('GET', jsonPath, true);
        xhr.onload = () => { if (xhr.status === 200 || xhr.status === 0) buildStage(JSON.parse(xhr.responseText)); };
        xhr.send();
    } catch(e) {}
});
};
gdjs.evtsExt__FNF__FNF_Background_Animator.FNF_Background_Animator.prototype.LoadStageContext.eventsList0 = function(runtimeScene, eventsFunctionContext) {

{


gdjs.evtsExt__FNF__FNF_Background_Animator.FNF_Background_Animator.prototype.LoadStageContext.userFunc0xea7d60(runtimeScene, eventsFunctionContext);

}


};

gdjs.evtsExt__FNF__FNF_Background_Animator.FNF_Background_Animator.prototype.LoadStage = function(ModName, StageName, parentEventsFunctionContext) {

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
        if (!(scopeInstanceContainer && scopeInstanceContainer.isObjectRegistered(objectName))) {
          eventsFunctionContext._objectArraysMap[objectName].push(object);
        }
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
if (argName === "StageName") return StageName;
    return "";
  },
  getOnceTriggers: function() { return that._onceTriggers; }
};

gdjs.evtsExt__FNF__FNF_Background_Animator.FNF_Background_Animator.prototype.LoadStageContext.GDObjectObjects1.length = 0;

gdjs.evtsExt__FNF__FNF_Background_Animator.FNF_Background_Animator.prototype.LoadStageContext.eventsList0(runtimeScene, eventsFunctionContext);
gdjs.evtsExt__FNF__FNF_Background_Animator.FNF_Background_Animator.prototype.LoadStageContext.GDObjectObjects1.length = 0;


return;
}
gdjs.evtsExt__FNF__FNF_Background_Animator.FNF_Background_Animator.prototype.doStepPreEventsContext = {};
gdjs.evtsExt__FNF__FNF_Background_Animator.FNF_Background_Animator.prototype.doStepPreEventsContext.idToCallbackMap = new Map();
gdjs.evtsExt__FNF__FNF_Background_Animator.FNF_Background_Animator.prototype.doStepPreEventsContext.GDObjectObjects1= [];


gdjs.evtsExt__FNF__FNF_Background_Animator.FNF_Background_Animator.prototype.doStepPreEventsContext.userFunc0xe90d08 = function GDJSInlineCode(runtimeScene, eventsFunctionContext) {
"use strict";
const obj = eventsFunctionContext.getObjects("Object")[0];
if (!obj || obj._stageBaseX === undefined) return;

const dt = runtimeScene.getTimeManager().getElapsedTime();
let currentImagePath = "";
let tX = 0, tY = 0;

if (obj._isAnim && obj._frames) {
    const msPerFrame = 1000 / 24; 
    const maxFrames = obj._frames.length;

    obj._timer += dt;
    if (obj._timer >= msPerFrame) {
        obj._frameIdx += Math.floor(obj._timer / msPerFrame);
        obj._timer %= msPerFrame;
        if (obj._frameIdx >= maxFrames) obj._frameIdx = 0; 
    }

    const currentFrame = obj._frames[Math.floor(obj._frameIdx)];
    currentImagePath = currentFrame.exactImage;
    tX = currentFrame.tX;
    tY = currentFrame.tY;
} else if (!obj._isAnim && obj._exactImage) {
    currentImagePath = obj._exactImage;
} else return;

const pixiTexture = PIXI.Texture.from(currentImagePath);

if (pixiTexture && pixiTexture.valid) {
    const ro = obj.getRendererObject();
    if (ro) {
        if (ro.texture !== undefined) ro.texture = pixiTexture;
        else if (ro.sprite) ro.sprite.texture = pixiTexture;
        else if (ro._sprite) ro._sprite.texture = pixiTexture;
        else if (ro.children && ro.children.length > 0 && ro.children[0].texture !== undefined) {
            ro.children[0].texture = pixiTexture;
        }
        
        if (obj._customUnscaledWidth !== pixiTexture.width) {
            obj.getUnscaledWidth = function() { return pixiTexture.width; };
            obj.getUnscaledHeight = function() { return pixiTexture.height; };
            obj._customUnscaledWidth = pixiTexture.width;
        }

        const tW = pixiTexture.width * obj._stageScaleX;
        const tH = pixiTexture.height * obj._stageScaleY;
        
        if (obj.getWidth() !== tW) obj.setWidth(tW);
        if (obj.getHeight() !== tH) obj.setHeight(tH);
        
        const layerName = obj.getLayer();
        const layer = runtimeScene.getLayer(layerName);
        
        const camX = layer.getCameraX();
        const camY = layer.getCameraY();
        
        const winW = runtimeScene.getGame().getGameResolutionWidth();
        const winH = runtimeScene.getGame().getGameResolutionHeight();
        
        const camLeft = camX - (winW / 2);
        const camTop = camY - (winH / 2);
        
        const prlxX = obj.getVariables().get("ParallaxX").getAsNumber();
        const prlxY = obj.getVariables().get("ParallaxY").getAsNumber();
        
        const fX = obj._stageBaseX + (camLeft * (1 - prlxX)) - (tX * obj._stageScaleX);
        const fY = obj._stageBaseY + (camTop * (1 - prlxY)) - (tY * obj._stageScaleY);
        
        if (obj.getX() !== fX) obj.setX(fX);
        if (obj.getY() !== fY) obj.setY(fY);
    }
}
};
gdjs.evtsExt__FNF__FNF_Background_Animator.FNF_Background_Animator.prototype.doStepPreEventsContext.eventsList0 = function(runtimeScene, eventsFunctionContext) {

{


gdjs.evtsExt__FNF__FNF_Background_Animator.FNF_Background_Animator.prototype.doStepPreEventsContext.userFunc0xe90d08(runtimeScene, eventsFunctionContext);

}


};

gdjs.evtsExt__FNF__FNF_Background_Animator.FNF_Background_Animator.prototype.doStepPreEvents = function(parentEventsFunctionContext) {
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
        if (!(scopeInstanceContainer && scopeInstanceContainer.isObjectRegistered(objectName))) {
          eventsFunctionContext._objectArraysMap[objectName].push(object);
        }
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

gdjs.evtsExt__FNF__FNF_Background_Animator.FNF_Background_Animator.prototype.doStepPreEventsContext.GDObjectObjects1.length = 0;

gdjs.evtsExt__FNF__FNF_Background_Animator.FNF_Background_Animator.prototype.doStepPreEventsContext.eventsList0(runtimeScene, eventsFunctionContext);
gdjs.evtsExt__FNF__FNF_Background_Animator.FNF_Background_Animator.prototype.doStepPreEventsContext.GDObjectObjects1.length = 0;


return;
}


gdjs.registerBehavior("FNF::FNF_Background_Animator", gdjs.evtsExt__FNF__FNF_Background_Animator.FNF_Background_Animator);
