import * as cdk from 'aws-cdk-lib';
import {Construct} from 'constructs';
import {LambdaIntegration, RestApi} from "aws-cdk-lib/aws-apigateway";
import {NodejsFunction} from "aws-cdk-lib/aws-lambda-nodejs";
import {Runtime} from "aws-cdk-lib/aws-lambda";
import * as path from "node:path";
import {Subscription, SubscriptionProtocol, Topic} from "aws-cdk-lib/aws-sns";
import {Bucket} from "aws-cdk-lib/aws-s3";
import {AttributeType, BillingMode, Table} from "aws-cdk-lib/aws-dynamodb";
import {ServicePrincipal} from "aws-cdk-lib/aws-iam";


export class ExamPreparationStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props?: cdk.StackProps) {
    super(scope, id, props);

    const songTable = new Table(this, 'SongTable', {
      partitionKey: {
        name: "PK",
        type: AttributeType.STRING
      },
      sortKey: {
        name: "SK",
        type: AttributeType.STRING
      },
      billingMode: BillingMode.PAY_PER_REQUEST
    });

    songTable.addGlobalSecondaryIndex({
      indexName: "Artist-Index",
      partitionKey: {
        name: "artist",
        type: AttributeType.STRING
      }
    });

    const coverPhotoBucket = new Bucket(this, 'CoverPhotoBucket');

    const topic = new Topic(this, 'BoykoTopic');

    const subscription = new Subscription(this, 'BoykoSubscription', {
      protocol: SubscriptionProtocol.EMAIL,
      endpoint: "yosifyosifov4393@gmail.com",
      topic,
    });

    const addSongLambdaFunction = new NodejsFunction(this, 'AddSongLambdaFunction', {
      handler: "handler",
      runtime: Runtime.NODEJS_20_X,
      entry: path.join(__dirname, '/../src/addSongHandler.ts'),
      environment: {
        TABLE_NAME: songTable.tableName,
      }
    });

    songTable.grantWriteData(addSongLambdaFunction);

    const playSongLambdaFunction = new NodejsFunction(this, 'PlaySongLambdaFunction', {
      handler: "handler",
      runtime: Runtime.NODEJS_20_X,
      entry: path.join(__dirname, '/../src/playSongHandler.ts'),
      environment: {

      }
    });

    playSongLambdaFunction.addPermission("AllowEventBridgeRuleInvoke", {
      principal: new ServicePrincipal("events.amazonaws.com"),
      action: "lambda:InvokeFunction",
      sourceArn: `arn:aws:events:${this.region}:${this.account}:rule/*`
    });

    const api = new RestApi(this, 'AddSongApi'); // for the API GATEWAY
    const resource = api.root.addResource("song")
    resource.addMethod("POST", new LambdaIntegration(addSongLambdaFunction, {
      proxy: true,
    }));


  }
}
