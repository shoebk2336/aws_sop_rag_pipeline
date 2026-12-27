from boto3.dynamodb.conditions import Key

def get_chat_history(user_id, chat_id):

    response = table.query(
        KeyConditionExpression=
            Key("user_id").eq(user_id) &
            Key("message_key").begins_with(f"{chat_id}#"),

        ScanIndexForward=True
    )

    return response["Items"]