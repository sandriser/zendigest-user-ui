import { CognitoUserPool } from 'amazon-cognito-identity-js';

const poolData = {
  UserPoolId: 'eu-north-1_rWbsoasSj',    // e.g. us-east-1_abcdefghi
  ClientId: '5e2nno9f93rvmerik644sq2ptd',     // e.g. 123abc456def
};

export const userPool = new CognitoUserPool(poolData);
