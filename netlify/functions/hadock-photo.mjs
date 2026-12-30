import {createPhotoHandler} from '../lib/hadock-photo.mjs';
import {service} from '../lib/hadock-service.mjs';
export default createPhotoHandler(service);
export const config={path:'/api/hadock/photo',rateLimit:{action:'rate_limit',aggregateBy:['ip','domain'],windowSize:60,windowLimit:6}};
