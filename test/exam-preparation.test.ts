
import {App} from "aws-cdk-lib";
import {ExamPreparationStack} from "../lib/exam-preparation-stack";
import {Template} from "aws-cdk-lib/assertions";

test('Stack snapshot test', () => {
   const app = new App();
   const stack = new ExamPreparationStack(app, 'MyTestStack');
   const template = Template.fromStack(stack);

   expect(template).toMatchSnapshot();
});
