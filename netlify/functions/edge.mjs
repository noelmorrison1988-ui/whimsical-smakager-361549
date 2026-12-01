import {getStore} from '@netlify/blobs';
import {createHandler} from '../../server/edge-core.mjs';
// Preview deployments use their own store; they never write production learning.
const namespace=process.env.CONTEXT==='production'?'production':(process.env.DEPLOY_ID||'development');
export default createHandler(()=>getStore({name:'nm-edge-'+namespace,consistency:'strong'}));
