const {
  RequestInterceptor
} = require('ask-sdk-core');

const PROJECT_NAME = 'Shopping';

const RequestInterceptorImpl = {
  async process(handlerInput) {
    const { attributesManager, requestEnvelope } = handlerInput;
    const sessionAttributes = attributesManager.getSessionAttributes();
    const persistentAttributes = await attributesManager.getPersistentAttributes();

    // Get or initialize project ID from persistent storage
    let projectId = persistentAttributes.projectId;

    if (!projectId) {
      // No project ID stored, we'll search for or create it later
      sessionAttributes.projectId = null;
      sessionAttributes.needsProjectSetup = true;
    } else {
      sessionAttributes.projectId = projectId;
      sessionAttributes.needsProjectSetup = false;
    }

    attributesManager.setSessionAttributes(sessionAttributes);
  }
};

module.exports = RequestInterceptorImpl;
