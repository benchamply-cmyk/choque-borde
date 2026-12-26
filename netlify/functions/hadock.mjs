// Reuses the existing provider, account validation and local educational corpus.
import {createHandler} from '../lib/hadock-core.mjs';
import {service} from '../lib/hadock-service.mjs';
export default createHandler(service);
export const config={path:'/api/hadock',rateLimit:{action:'rate_limit',aggregateBy:['ip','domain'],windowSize:60,windowLimit:15}};
