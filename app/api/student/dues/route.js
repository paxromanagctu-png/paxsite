import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/authOptions";
import { prisma } from "@/lib/prisma";


export async function GET(){

    const session = await getServerSession(authOptions);


    if(!session){
        return NextResponse.json(
            {error:"Unauthorized"},
            {status:401}
        );
    }


    const dues = await prisma.duesRecord.findMany({

        where:{
            userId:session.user.id
        },

        orderBy:{
            createdAt:"desc"
        }

    });



    return NextResponse.json(dues);

}